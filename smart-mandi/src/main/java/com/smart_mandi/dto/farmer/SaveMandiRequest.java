package com.smart_mandi.dto.farmer;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SaveMandiRequest {

    @NotNull(message = "Mandi ID is required")
    private Long mandiId;

    @Size(max = 120, message = "Nickname must be at most 120 characters")
    private String nickname;
}
