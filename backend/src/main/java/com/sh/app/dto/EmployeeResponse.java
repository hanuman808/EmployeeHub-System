
package com.sh.app.dto;

import java.math.BigDecimal;

import com.sh.app.entity.Gender;
import com.sh.app.entity.Role;

public record EmployeeResponse(
        Long id,
        String name,
        String email,

        // Legacy enum role (backward compatibility)
        Role role,

        BigDecimal salary,
        int age,
        Gender gender,
        Long departmentId,
        String departmentName,

        // Database-backed configurable role
        Long accessRoleId,
        String accessRoleName
) {
}
