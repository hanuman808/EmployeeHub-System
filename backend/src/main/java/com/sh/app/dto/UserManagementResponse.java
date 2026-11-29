
package com.sh.app.dto;

import com.sh.app.entity.Employee;
import com.sh.app.entity.Role;

public record UserManagementResponse(
        Long id,
        String name,
        String email,
        Role role,
        Long accessRoleId,
        String accessRoleName,
        boolean active,
        Long departmentId,
        String departmentName
) {

    public static UserManagementResponse from(Employee employee) {

        Long departmentId = employee.getDepartment() != null
                ? employee.getDepartment().getId()
                : null;

        String departmentName = employee.getDepartment() != null
                ? employee.getDepartment().getName()
                : null;

        Long accessRoleId = employee.getAccessRole() != null
                ? employee.getAccessRole().getId()
                : null;

        String accessRoleName = employee.getAccessRole() != null
                ? employee.getAccessRole().getName()
                : null;

        return new UserManagementResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getRole() != null
                        ? employee.getRole()
                        : Role.EMPLOYEE,
                accessRoleId,
                accessRoleName,
                employee.isActive(),
                departmentId,
                departmentName
        );
    }
}
