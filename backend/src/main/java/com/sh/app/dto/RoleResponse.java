
package com.sh.app.dto;

import java.util.List;

import com.sh.app.entity.AccessRole;

public record RoleResponse(
        Long id,
        String name,
        String description,
        boolean systemRole,
        List<String> permissions
) {

    public static RoleResponse from(AccessRole role) {

        List<String> permissionCodes = role.getPermissions()
                .stream()
                .map(permission -> permission.getCode())
                .sorted()
                .toList();

        return new RoleResponse(
                role.getId(),
                role.getName(),
                role.getDescription(),
                role.isSystemRole(),
                permissionCodes
        );
    }
}
