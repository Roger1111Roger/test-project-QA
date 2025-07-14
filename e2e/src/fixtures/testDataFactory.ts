// fixtures/testDataFactory.ts
import { faker } from '@faker-js/faker';

export interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  age: string;
  salary: string;
  department: string;
}

export class TestDataFactory {
  static createUser(overrides?: Partial<UserData>): UserData {
    const defaultUser: UserData = {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      age: faker.number.int({ min: 18, max: 65 }).toString(),
      salary: faker.number.int({ min: 30000, max: 120000 }).toString(),
      department: faker.commerce.department(),
    };

    return { ...defaultUser, ...overrides };
  }

  static createMultipleUsers(count: number): UserData[] {
    return Array.from({ length: count }, () => this.createUser());
  }

  static createUserWithInvalidData(): Partial<UserData> {
    return {
      firstName: '', // Empty required field
      lastName: faker.person.lastName(),
      email: 'invalid-email', // Invalid email format
      age: faker.number.int({ min: 200, max: 300 }).toString(), // Unrealistic age
      salary: faker.number.int({ min: 30000, max: 120000 }).toString(),
      department: faker.commerce.department(),
    };
  }

  static createUserWithSpecificEmail(emailPrefix: string): UserData {
    return this.createUser({
      email: `${emailPrefix}.${Date.now()}@example.com`,
    });
  }

  static createUserForDepartment(department: string): UserData {
    return this.createUser({
      department,
    });
  }

  static createSeniorUser(): UserData {
    return this.createUser({
      age: faker.number.int({ min: 50, max: 65 }).toString(),
      salary: faker.number.int({ min: 80000, max: 150000 }).toString(),
    });
  }

  static createJuniorUser(): UserData {
    return this.createUser({
      age: faker.number.int({ min: 20, max: 30 }).toString(),
      salary: faker.number.int({ min: 25000, max: 50000 }).toString(),
    });
  }
}