
package com.sh.app.config;

import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.sh.app.entity.AccessRole;
import com.sh.app.entity.Employee;
import com.sh.app.entity.Role;
import com.sh.app.repositories.AccessRoleRepository;
import com.sh.app.repositories.EmployeeRepo;

@Component
@Order(2)
public class EmployeeRoleMigrationRunner implements ApplicationRunner {

    private final EmployeeRepo employeeRepo;
    private final AccessRoleRepository accessRoleRepository;

    public EmployeeRoleMigrationRunner(
            EmployeeRepo employeeRepo,
            AccessRoleRepository accessRoleRepository) {

        this.employeeRepo = employeeRepo;
        this.accessRoleRepository = accessRoleRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        AccessRole adminRole = accessRoleRepository
                .findByNameIgnoreCase("ADMIN")
                .orElseThrow(() ->
                        new IllegalStateException("ADMIN access role not found"));

        AccessRole employeeRole = accessRoleRepository
                .findByNameIgnoreCase("EMPLOYEE")
                .orElseThrow(() ->
                        new IllegalStateException("EMPLOYEE access role not found"));

        List<Employee> employees = employeeRepo.findAll();

        int updated = 0;

        for (Employee employee : employees) {

            if (employee.getAccessRole() != null) {
                continue;
            }

            Role existingRole = employee.getRole();

            if (existingRole == Role.ADMIN) {
                employee.setAccessRole(adminRole);
            } else {
                employee.setAccessRole(employeeRole);
            }

            updated++;
        }

        if (updated > 0) {
            employeeRepo.saveAll(employees);
        }

        System.out.println(
                "Employee role migration completed. Accounts updated: " + updated
        );
    }
}
