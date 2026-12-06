
package com.gather.backend.config;

import com.gather.backend.model.StaffUser;
import com.gather.backend.repository.StaffUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class StaffDataInitializer implements CommandLineRunner {

    private final StaffUserRepository staffUserRepository;
    private final PasswordEncoder passwordEncoder;

    public StaffDataInitializer(
            StaffUserRepository staffUserRepository,
            PasswordEncoder passwordEncoder) {
        this.staffUserRepository = staffUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (staffUserRepository.findByUsername("admin").isEmpty()) {
            StaffUser staff = new StaffUser();

            staff.setUsername("admin");
            staff.setPasswordHash(
                    passwordEncoder.encode("GatherStaff2026!"));
            staff.setRole("ADMIN");

            staffUserRepository.save(staff);
        }
    }
}
