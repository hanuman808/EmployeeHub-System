
package com.sh.app.dto;

import com.sh.app.entity.Permission;

public record PermissionResponse(
        Long id,
        String code,
        String module,
        String action,
        String description
) {

    public static PermissionResponse from(Permission permission) {

        return new PermissionResponse(
                permission.getId(),
                permission.getCode(),
                permission.getModule(),
                permission.getAction(),
                permission.getDescription()
        );
    }
}
