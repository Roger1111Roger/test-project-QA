// fixtures/testDataFactory.ts
import { faker } from "@faker-js/faker";

export interface UserData {
  age: string;
  department: string;
  email: string;
  firstName: string;
  lastName: string;
  salary: string;
}

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class TestDataFactory {
  public static createJuniorUser(): UserData {
    return this.createUser({
      age: faker.number.int({ max: 30, min: 20 }).toString(),
      salary: faker.number.int({ max: 50000, min: 25000 }).toString(),
    });
  }

  public static createMultipleUsers(count: number): UserData[] {
    return Array.from({ length: count }, () => this.createUser());
  }

  public static createSeniorUser(): UserData {
    return this.createUser({
      age: faker.number.int({ max: 65, min: 50 }).toString(),
      salary: faker.number.int({ max: 150000, min: 80000 }).toString(),
    });
  }

  public static createUser(overrides?: Partial<UserData>): UserData {
    const defaultUser: UserData = {
      age: faker.number.int({ max: 65, min: 18 }).toString(),
      department: faker.commerce.department(),
      email: faker.internet.email(),
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      salary: faker.number.int({ max: 120000, min: 30000 }).toString(),
    };

    return { ...defaultUser, ...overrides };
  }

  public static createUserForDepartment(department: string): UserData {
    return this.createUser({
      department,
    });
  }

  public static createUserWithInvalidData(): Partial<UserData> {
    return {
      age: faker.number.int({ max: 300, min: 200 }).toString(), // Unrealistic age
      department: faker.commerce.department(),
      email: "invalid-email", // Invalid email format
      firstName: "", // Empty required field
      lastName: faker.person.lastName(),
      salary: faker.number.int({ max: 120000, min: 30000 }).toString(),
    };
  }

  public static createUserWithSpecificEmail(emailPrefix: string): UserData {
    return this.createUser({
      email: `${emailPrefix}.${Date.now()}@example.com`,
    });
  }
}
