
package com.sh.app.mapper;

import org.springframework.stereotype.Component;

import com.sh.app.dto.EmployeeResponse;
import com.sh.app.entity.AccessRole;
import com.sh.app.entity.Employee;
import com.sh.app.entity.Role;

@Component
public class EmployeeMapper {

    public EmployeeResponse toResponse(Employee e) {

        Role role = e.getRole() == null
                ? Role.EMPLOYEE
                : e.getRole();

        Long departmentId = null;
        String departmentName = null;

        if (e.getDepartment() != null) {
            departmentId = e.getDepartment().getId();
            departmentName = e.getDepartment().getName();
        }

        Long accessRoleId = null;
        String accessRoleName = null;

        AccessRole accessRole = e.getAccessRole();

        if (accessRole != null) {
            accessRoleId = accessRole.getId();
            accessRoleName = accessRole.getName();
        }

        return new EmployeeResponse(
                e.getId(),
                e.getName(),
                e.getEmail(),
                role,
                e.getSalary(),
                e.getAge(),
                e.getGender(),
                departmentId,
                departmentName,
                accessRoleId,
                accessRoleName
        );
    }
}
