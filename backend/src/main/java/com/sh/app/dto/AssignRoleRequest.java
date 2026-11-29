
package com.sh.app.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AssignRoleRequest(
        @NotNull(message = "Role ID is required")
        @Positive(message = "Role ID must be greater than zero")
        Long roleId
) {
}
