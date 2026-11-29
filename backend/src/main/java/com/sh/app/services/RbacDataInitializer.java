package com.sh.app.services;

import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sh.app.entity.AccessRole;
import com.sh.app.entity.Permission;
import com.sh.app.repositories.AccessRoleRepository;
import com.sh.app.repositories.PermissionRepository;

@Service
public class RbacDataInitializer {

    private final AccessRoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    public RbacDataInitializer(
            AccessRoleRepository roleRepository,
            PermissionRepository permissionRepository) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
    }

    @Transactional
    public void initializeDefaults() {

        Map<String, Permission> permissions = new LinkedHashMap<>();

        // Create permission records only when they do not exist.
        addPermission(permissions, "DASHBOARD_VIEW",
                "DASHBOARD", "VIEW", "View dashboard");

        addPermission(permissions, "EMPLOYEE_VIEW",
                "EMPLOYEES", "VIEW", "View employees");

        addPermission(permissions, "EMPLOYEE_CREATE",
                "EMPLOYEES", "CREATE", "Create employees");

        addPermission(permissions, "EMPLOYEE_UPDATE",
                "EMPLOYEES", "UPDATE", "Update employees");

        addPermission(permissions, "EMPLOYEE_DELETE",
                "EMPLOYEES", "DELETE", "Delete employees");

        addPermission(permissions, "DEPARTMENT_VIEW",
                "DEPARTMENTS", "VIEW", "View departments");

        addPermission(permissions, "DEPARTMENT_CREATE",
                "DEPARTMENTS", "CREATE", "Create departments");

        addPermission(permissions, "DEPARTMENT_UPDATE",
                "DEPARTMENTS", "UPDATE", "Update departments");

        addPermission(permissions, "DEPARTMENT_DELETE",
                "DEPARTMENTS", "DELETE", "Delete departments");

        addPermission(permissions, "ATTENDANCE_VIEW",
                "ATTENDANCE", "VIEW", "View attendance");

        addPermission(permissions, "ATTENDANCE_VIEW_OWN",
                "ATTENDANCE", "VIEW_OWN", "View own attendance");

        addPermission(permissions, "ATTENDANCE_MANAGE",
                "ATTENDANCE", "MANAGE", "Manage attendance");

        addPermission(permissions, "LEAVE_VIEW",
                "LEAVE", "VIEW", "View leave requests");

        addPermission(permissions, "LEAVE_VIEW_OWN",
                "LEAVE", "VIEW_OWN", "View own leave requests");

        addPermission(permissions, "LEAVE_APPLY",
                "LEAVE", "APPLY", "Apply for leave");

        addPermission(permissions, "LEAVE_APPROVE",
                "LEAVE", "APPROVE", "Approve leave requests");

        addPermission(permissions, "LEAVE_REJECT",
                "LEAVE", "REJECT", "Reject leave requests");

        addPermission(permissions, "PAYROLL_VIEW",
                "PAYROLL", "VIEW", "View payroll");

        addPermission(permissions, "PAYROLL_VIEW_OWN",
                "PAYROLL", "VIEW_OWN", "View own payroll");

        addPermission(permissions, "PAYROLL_MANAGE",
                "PAYROLL", "MANAGE", "Manage payroll");

        addPermission(permissions, "PAYROLL_EXPORT",
                "PAYROLL", "EXPORT", "Export payroll");

        addPermission(permissions, "USER_VIEW",
                "USER_MANAGEMENT", "VIEW", "View user accounts");

        addPermission(permissions, "USER_MANAGE",
                "USER_MANAGEMENT", "MANAGE", "Manage user accounts");

        addPermission(permissions, "ROLE_VIEW",
                "ROLES", "VIEW", "View roles");

        addPermission(permissions, "ROLE_MANAGE",
                "ROLES", "MANAGE", "Manage roles and permissions");

        addPermission(permissions, "RECRUITMENT_VIEW",
                "RECRUITMENT", "VIEW", "View jobs and candidates");

        addPermission(permissions, "RECRUITMENT_MANAGE",
                "RECRUITMENT", "MANAGE", "Manage jobs and candidates");

        // ADMIN: all permissions.
        createRoleIfMissing(
                "ADMIN",
                "Full system access",
                permissions.keySet()
        );

        // HR_MANAGER: HR-related permissions.
        createRoleIfMissing(
                "HR_MANAGER",
                "Manage employees, attendance and leave",
                Set.of(
                        "DASHBOARD_VIEW",
                        "EMPLOYEE_VIEW",
                        "EMPLOYEE_CREATE",
                        "EMPLOYEE_UPDATE",
                        "DEPARTMENT_VIEW",
                        "ATTENDANCE_VIEW",
                        "ATTENDANCE_MANAGE",
                        "LEAVE_VIEW",
                        "LEAVE_APPROVE",
                        "LEAVE_REJECT",
                        "PAYROLL_VIEW"
                )
        );

        // EMPLOYEE: access to own information.
        createRoleIfMissing(
                "EMPLOYEE",
                "Basic employee access",
                Set.of(
                        "DASHBOARD_VIEW",
                        "ATTENDANCE_VIEW_OWN",
                        "LEAVE_VIEW_OWN",
                        "LEAVE_APPLY",
                        "PAYROLL_VIEW_OWN"
                )
        );

        // ADMIN always keeps every permission, including ones added later.
        // (createRoleIfMissing skips roles that already exist.)
        roleRepository.findByNameIgnoreCase("ADMIN").ifPresent(admin -> {
            admin.setPermissions(new LinkedHashSet<>(permissions.values()));
            roleRepository.save(admin);
        });
    }

    private void addPermission(
            Map<String, Permission> permissions,
            String code,
            String module,
            String action,
            String description) {

        Permission permission = permissionRepository
                .findByCode(code)
                .orElseGet(() -> permissionRepository.save(
                        new Permission(code, module, action, description)
                ));

        permissions.put(code, permission);
    }

    private void createRoleIfMissing(
            String name,
            String description,
            Set<String> permissionCodes) {

        if (roleRepository.existsByNameIgnoreCase(name)) {
            return;
        }

        AccessRole role = new AccessRole(
                name,
                description,
                true
        );

        Set<Permission> assignedPermissions = new LinkedHashSet<>();

        for (String code : permissionCodes) {
            Permission permission = permissionRepository
                    .findByCode(code)
                    .orElseThrow(() -> new IllegalStateException(
                            "Permission not found: " + code
                    ));

            assignedPermissions.add(permission);
        }

        role.setPermissions(assignedPermissions);

        roleRepository.save(role);
    }
}