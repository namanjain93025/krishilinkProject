package com.smart_mandi.dto.admin;

import com.smart_mandi.enums.AccountStatus;
import com.smart_mandi.enums.Role;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminUserUpdateRequest {

    private AccountStatus status;
    private Role role;
}
