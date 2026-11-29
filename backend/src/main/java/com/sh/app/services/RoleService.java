package com.sh.app.services;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sh.app.dto.PermissionResponse;
import com.sh.app.dto.RoleRequest;
import com.sh.app.dto.RoleResponse;
import com.sh.app.entity.AccessRole;
import com.sh.app.entity.Permission;
import com.sh.app.repositories.AccessRoleRepository;
import com.sh.app.repositories.PermissionRepository;

@Service
@Transactional(readOnly = true)
public class RoleService {

    private static final String ADMIN_ROLE = "ADMIN";

    private final AccessRoleRepository accessRoleRepository;
    private final PermissionRepository permissionRepository;

    public RoleService(
            AccessRoleRepository accessRoleRepository,
            PermissionRepository permissionRepository) {

        this.accessRoleRepository = accessRoleRepository;
        this.permissionRepository = permissionRepository;
    }

    // Get all roles
    public List<RoleResponse> getAllRoles() {
        return accessRoleRepository.findAll()
                .stream()
                .map(RoleResponse::from)
                .toList();
    }

    // Get all permissions
    public List<PermissionResponse> getAllPermissions() {
        return permissionRepository.findAll()
                .stream()
                .map(PermissionResponse::from)
                .toList();
    }

    // Create a custom role
    @Transactional
    public RoleResponse createRole(RoleRequest request) {

        String roleName = request.name().trim().toUpperCase();

        if (accessRoleRepository.existsByNameIgnoreCase(roleName)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Role already exists: " + roleName
            );
        }

        AccessRole role = new AccessRole(
                roleName,
                request.description(),
                false
        );

        role.setPermissions(resolvePermissions(request.permissionCodes()));

        return RoleResponse.from(accessRoleRepository.save(role));
    }

    // Update description and permissions of a role.
    // Only ADMIN is protected, so nobody can remove their own access.
    // Other system roles (HR_MANAGER, EMPLOYEE) can be edited but not renamed.
    @Transactional
    public RoleResponse updateRole(Long id, RoleRequest request) {

        AccessRole role = findRole(id);

        if (ADMIN_ROLE.equalsIgnoreCase(role.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "The ADMIN role always keeps full access and cannot be changed."
            );
        }

        role.setDescription(request.description());
        role.setPermissions(resolvePermissions(request.permissionCodes()));

        return RoleResponse.from(accessRoleRepository.save(role));
    }

    // Delete a custom role that no user has
    @Transactional
    public void deleteRole(Long id) {

        AccessRole role = findRole(id);

        if (role.isSystemRole()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "System roles cannot be deleted."
            );
        }

        try {
            accessRoleRepository.delete(role);
            accessRoleRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This role is assigned to users. Reassign them first."
            );
        }
    }

    private AccessRole findRole(Long id) {
        return accessRoleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Role not found"
                ));
    }

    private Set<Permission> resolvePermissions(Set<String> codes) {

        Set<Permission> permissions = new LinkedHashSet<>();

        for (String code : codes) {
            Permission permission = permissionRepository
                    .findByCode(code.trim())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Invalid permission code: " + code
                    ));

            permissions.add(permission);
        }

        return permissions;
    }
}