
package com.sh.app.dto;

import java.util.Set;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RoleRequest(

        @NotBlank(message = "Role name is required")
        @Size(max = 50, message = "Role name cannot exceed 50 characters")
        @Pattern(
                regexp = "^[A-Z][A-Z0-9_]*$",
                message = "Role name must use uppercase letters, numbers and underscores"
        )
        String name,

        @Size(max = 255, message = "Description cannot exceed 255 characters")
        String description,

        @NotNull(message = "Permission codes are required")
        Set<String> permissionCodes

) {}
