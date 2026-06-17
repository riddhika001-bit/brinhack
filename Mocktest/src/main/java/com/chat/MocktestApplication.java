package com.chat;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.chat.entity.User;
import com.chat.repo.Userrepo;

@EnableAsync
@EnableScheduling
@SpringBootApplication
public class MocktestApplication {

	public static void main(String[] args) {
		SpringApplication.run(MocktestApplication.class, args);
	}

	@Bean
	public CommandLineRunner initData(Userrepo userRepo, PasswordEncoder encoder) {
		return args -> {
			userRepo.findByEmail("admin@exam.com").ifPresentOrElse(
				admin -> {
					if (!"ADMIN".equals(admin.getRole())) {
						admin.setRole("ADMIN");
						userRepo.save(admin);
						System.out.println("✅ Promoted existing user to admin role: admin@exam.com");
					}
				},
				() -> {
					User admin = new User();
					admin.setName("Super Admin");
					admin.setEmail("admin@exam.com");
					admin.setPhone("1234567890");
					admin.setPassword(encoder.encode("admin123"));
					admin.setRole("ADMIN");
					userRepo.save(admin);
					System.out.println("✅ Created default admin account: admin@exam.com / admin123");
				}
			);
		};
	}

}
