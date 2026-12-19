package com.smart_mandi.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.smart_mandi.config.JwtProperties;
import com.smart_mandi.entity.FarmerCrop;
import com.smart_mandi.entity.User;
import com.smart_mandi.enums.AccountStatus;
import com.smart_mandi.enums.Role;
import com.smart_mandi.repository.FarmerCropRepository;
import com.smart_mandi.repository.UserRepository;

import jakarta.servlet.http.Cookie;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class SecurityIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FarmerCropRepository farmerCropRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtProperties jwtProperties;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
            .apply(springSecurity())
            .build();
    }

    @Test
    void registerAndLoginSuccess_assignsFarmerRoleAndSetsRefreshCookie() throws Exception {
        String email = "farmer_" + UUID.randomUUID() + "@krishilink.test";
        String registerBody = """
            {
              "fullName": "Ramesh Farmer",
              "email": "%s",
              "phoneNumber": "+91 9876543210",
              "password": "StrongPassword!123",
              "role": "ADMIN"
            }
            """.formatted(email);

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registerBody))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.accessToken").isNotEmpty())
            .andExpect(jsonPath("$.user.email").value(email.toLowerCase()))
            .andExpect(jsonPath("$.user.role").value("FARMER"))
            .andExpect(cookie().exists(jwtProperties.getCookieName()))
            .andExpect(cookie().httpOnly(jwtProperties.getCookieName(), true))
            .andReturn();

        // Privilege escalation prevention: persisted user must be FARMER
        User saved = userRepository.findByEmailIgnoreCase(email).orElseThrow();
        assertThat(saved.getRole()).isEqualTo(Role.FARMER);

        String loginBody = """
            {
              "email": "%s",
              "password": "StrongPassword!123"
            }
            """.formatted(email);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginBody))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.accessToken").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("FARMER"))
            .andExpect(cookie().exists(jwtProperties.getCookieName()));

        assertThat(regResult.getResponse().getCookie(jwtProperties.getCookieName())).isNotNull();
    }

    @Test
    void duplicateRegistration_returnsConflict() throws Exception {
        String email = "dup_" + UUID.randomUUID() + "@krishilink.test";
        createUser(email, Role.FARMER, "Password123!");

        String body = """
            {
              "fullName": "Duplicate User",
              "email": "%s",
              "password": "Password123!"
            }
            """.formatted(email);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isConflict());
    }

    @Test
    void incorrectPassword_returnsGenericUnauthorizedError() throws Exception {
        String email = "wrongpw_" + UUID.randomUUID() + "@krishilink.test";
        createUser(email, Role.FARMER, "CorrectPass123!");

        String body = """
            {
              "email": "%s",
              "password": "WrongPassword!"
            }
            """.formatted(email);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }

    @Test
    void expiredAndTamperedJwts_returnUnauthorizedJson() throws Exception {
        User farmer = createUser("jwt_" + UUID.randomUUID() + "@krishilink.test", Role.FARMER, "Password123!");

        // Tampered token
        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer invalid.tampered.token"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        // Expired token signed with a different key
        SecretKey otherKey = new SecretKeySpec(
            "another-secret-key-at-least-32-bytes-long!!".getBytes(StandardCharsets.UTF_8),
            "HmacSHA256"
        );
        NimbusJwtEncoder otherEncoder = new NimbusJwtEncoder(new ImmutableSecret<>(otherKey));
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .issuer(jwtProperties.getIssuer())
            .audience(List.of(jwtProperties.getAudience()))
            .subject(String.valueOf(farmer.getId()))
            .issuedAt(Instant.now().minusSeconds(1200))
            .expiresAt(Instant.now().minusSeconds(60))
            .claim("role", "FARMER")
            .build();
        String badJwt = otherEncoder.encode(
            org.springframework.security.oauth2.jwt.JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims
            )
        ).getTokenValue();

        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer " + badJwt))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void refreshTokenRotationAndRevocation_enforcesSingleUseAndLogout() throws Exception {
        String email = "refresh_" + UUID.randomUUID() + "@krishilink.test";
        createUser(email, Role.FARMER, "Password123!");

        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"%s","password":"Password123!"}
                    """.formatted(email)))
            .andExpect(status().isOk())
            .andReturn();

        Cookie initialCookie = loginRes.getResponse().getCookie(jwtProperties.getCookieName());
        assertThat(initialCookie).isNotNull();

        // Rotate refresh token
        MvcResult refreshRes = mockMvc.perform(post("/api/auth/refresh")
                .with(csrf())
                .cookie(initialCookie))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.accessToken").isNotEmpty())
            .andReturn();

        Cookie rotatedCookie = refreshRes.getResponse().getCookie(jwtProperties.getCookieName());
        assertThat(rotatedCookie).isNotNull();
        assertThat(rotatedCookie.getValue()).isNotEqualTo(initialCookie.getValue());

        // Reusing old token fails with 401 and revokes active session
        mockMvc.perform(post("/api/auth/refresh")
                .with(csrf())
                .cookie(initialCookie))
            .andExpect(status().isUnauthorized());

        // Rotated token is now also revoked due to reuse detection
        mockMvc.perform(post("/api/auth/refresh")
                .with(csrf())
                .cookie(rotatedCookie))
            .andExpect(status().isUnauthorized());

        // Fresh login + logout revokes token
        MvcResult loginRes2 = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"%s","password":"Password123!"}
                    """.formatted(email)))
            .andExpect(status().isOk())
            .andReturn();
        Cookie cookie2 = loginRes2.getResponse().getCookie(jwtProperties.getCookieName());

        mockMvc.perform(post("/api/auth/logout")
                .with(csrf())
                .cookie(cookie2))
            .andExpect(status().isOk())
            .andExpect(cookie().maxAge(jwtProperties.getCookieName(), 0));

        mockMvc.perform(post("/api/auth/refresh")
                .with(csrf())
                .cookie(cookie2))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void unauthorizedAndRoleBasedAuthorization_enforced() throws Exception {
        // Unauthenticated -> 401
        mockMvc.perform(get("/api/farmer/dashboard"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        mockMvc.perform(get("/api/admin/users"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.status").value(401));

        String farmerEmail = "role_farmer_" + UUID.randomUUID() + "@krishilink.test";
        createUser(farmerEmail, Role.FARMER, "Password123!");
        String farmerToken = loginAndGetToken(farmerEmail, "Password123!");

        // Farmer can access farmer dashboard
        mockMvc.perform(get("/api/farmer/dashboard")
                .header("Authorization", "Bearer " + farmerToken))
            .andExpect(status().isOk());

        // Farmer cannot access admin endpoints -> 403
        mockMvc.perform(get("/api/admin/users")
                .header("Authorization", "Bearer " + farmerToken))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.status").value(403));

        mockMvc.perform(post("/api/admin/sync")
                .header("Authorization", "Bearer " + farmerToken))
            .andExpect(status().isForbidden());

        String adminEmail = "role_admin_" + UUID.randomUUID() + "@krishilink.test";
        createUser(adminEmail, Role.ADMIN, "Password123!");
        String adminToken = loginAndGetToken(adminEmail, "Password123!");

        // Admin can access admin endpoints
        mockMvc.perform(get("/api/admin/users")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/sync-logs")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());
    }

    @Test
    void crossUserResourceAccess_forbidden() throws Exception {
        User farmerA = createUser("farmerA_" + UUID.randomUUID() + "@krishilink.test", Role.FARMER, "Password123!");
        User farmerB = createUser("farmerB_" + UUID.randomUUID() + "@krishilink.test", Role.FARMER, "Password123!");

        FarmerCrop cropA = farmerCropRepository.save(FarmerCrop.builder()
            .user(farmerA)
            .commodity("Wheat")
            .variety("Lokwan")
            .grade("FAQ")
            .quantityQuintals(java.math.BigDecimal.TEN)
            .build());

        String tokenB = loginAndGetToken(farmerB.getEmail(), "Password123!");

        mockMvc.perform(delete("/api/farmer/crops/" + cropA.getId())
                .header("Authorization", "Bearer " + tokenB))
            .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/farmer/crops/" + cropA.getId())
                .header("Authorization", "Bearer " + tokenB)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "commodity": "Rice",
                      "variety": "Basmati",
                      "grade": "FAQ",
                      "quantityQuintals": 50
                    }
                    """))
            .andExpect(status().isForbidden());
    }

    @Test
    void publicMandiDiscoveryEndpoints_remainAccessibleWithoutAuth() throws Exception {
        mockMvc.perform(get("/api/commodities"))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/mandis/nearby")
                .param("latitude", "22.7196")
                .param("longitude", "75.8577")
                .param("radius", "50"))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/warehouses/nearby")
                .param("latitude", "22.7196")
                .param("longitude", "75.8577")
                .param("commodity", "Wheat")
                .param("quantity", "10"))
            .andExpect(status().isOk());
    }

    private User createUser(String email, Role role, String rawPassword) {
        return userRepository.save(User.builder()
            .fullName("Test User")
            .email(email)
            .passwordHash(passwordEncoder.encode(rawPassword))
            .role(role)
            .status(AccountStatus.ACTIVE)
            .build());
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"%s","password":"%s"}
                    """.formatted(email, password)))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode node = objectMapper.readTree(result.getResponse().getContentAsString());
        return node.get("accessToken").asText();
    }
}
