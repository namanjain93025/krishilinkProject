package com.smart_mandi.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Map;

import org.junit.jupiter.api.Test;

class RailwayRuntimeTest {

    @Test
    void convertsRailwayMysqlUrlToJdbc() {
        var settings = RailwayRuntime.resolveDataSource(Map.of(
            "DB_URL", "mysql://root:secret@mysql.railway.internal:3306/railway"
        ));

        assertEquals("mysql.railway.internal", settings.host());
        assertEquals("3306", settings.port());
        assertEquals("railway", settings.database());
        assertEquals("root", settings.username());
        assertEquals("secret", settings.password());
        assertTrue(settings.url().startsWith("jdbc:mysql://mysql.railway.internal:3306/railway?"));
        assertTrue(settings.url().contains("allowPublicKeyRetrieval=true"));
        assertTrue(settings.url().contains("useSSL=false"));
    }

    @Test
    void usesPluginHostWhenUrlStillPointsAtLocalhost() {
        var settings = RailwayRuntime.resolveDataSource(Map.of(
            "DB_URL", "jdbc:mysql://localhost:3306/smart_mandi",
            "DB_USERNAME", "root",
            "DB_PASSWORD", "secret",
            "MYSQLHOST", "mysql.railway.internal",
            "MYSQLPORT", "3306",
            "MYSQLDATABASE", "railway"
        ));

        assertEquals("railway", settings.database());
        assertTrue(settings.url().startsWith("jdbc:mysql://mysql.railway.internal:3306/railway?"));
        assertEquals("root", settings.username());
    }

    @Test
    void enablesSslForThePublicProxy() {
        var settings = RailwayRuntime.resolveDataSource(Map.of(
            "DB_URL", "jdbc:mysql://monorail.proxy.rlwy.net:12345/railway",
            "DB_USERNAME", "root",
            "DB_PASSWORD", "secret"
        ));

        assertTrue(settings.url().contains("useSSL=true"));
    }

    @Test
    void leavesLocalDevelopmentUnchanged() {
        assertNull(RailwayRuntime.resolveDataSource(Map.of(
            "DB_URL", "jdbc:mysql://localhost:3306/smart_mandi",
            "DB_USERNAME", "root",
            "DB_PASSWORD", "secret"
        )));
    }
}
