
package com.sh.app.security;

import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.sh.app.entity.AccessRole;
import com.sh.app.entity.Employee;
import com.sh.app.entity.Permission;
import com.sh.app.entity.Role;
import com.sh.app.repositories.EmployeeRepo;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final EmployeeRepo repo;

    public CustomUserDetailsService(EmployeeRepo repo) {
        this.repo = repo;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {

        Employee employee = repo.findByEmail(
                username.trim().toLowerCase(Locale.ROOT)
        ).orElseThrow(() ->
                new UsernameNotFoundException("User not found: " + username)
        );

        Set<SimpleGrantedAuthority> authorities = new HashSet<>();

        AccessRole accessRole = employee.getAccessRole();

        if (accessRole != null) {

            authorities.add(new SimpleGrantedAuthority(
                    "ROLE_" + accessRole.getName().toUpperCase(Locale.ROOT)
            ));

            for (Permission permission : accessRole.getPermissions()) {
                authorities.add(new SimpleGrantedAuthority(
                        permission.getCode()
                ));
            }

        } else {

            Role oldRole = employee.getRole() == null
                    ? Role.EMPLOYEE
                    : employee.getRole();

            authorities.add(new SimpleGrantedAuthority(
                    "ROLE_" + oldRole.name()
            ));
        }

        return User.withUsername(employee.getEmail())
                .password(employee.getPassword())
                .authorities(authorities)
                .disabled(!employee.isActive())
                .build();
    }
}
