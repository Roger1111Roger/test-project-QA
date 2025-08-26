import  {expect, Page, Locator} from "@playwright/test"

export default class TablePage{
    readonly page : Page;
    readonly addRecordButton: Locator;
    readonly registrationForm: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly ageInput: Locator;
    readonly salaryInput: Locator;
    readonly departmentinput: Locator;
    readonly submitForm: Locator;
    readonly deleteButton: Locator;
    readonly tablerow: Locator;


    constructor(page: Page){
        this.page = page;
        this.addRecordButton = page.locator("#addNewRecordButton");
        this.registrationForm = page.locator("#userForm");
        this.firstNameInput = page.locator("#firstName");
        this.lastNameInput = page.locator("#lastName");
        this.emailInput = page.locator("#userEmail");
        this.ageInput = page.locator("#age");
        this.salaryInput = page.locator("#salary");
        this.departmentinput = page.locator("#department");
        this.submitForm = page.locator("#submit");
        this.tablerow = page.locator('[role="rowgroup"] [role="row"]');
        this.deleteButton = page.locator("[title=Delete]");
        
    }

    public async goto() {
    await this.page.goto("/webtables");
    }

    public async assertWebTablesPagePresent(){
        await expect(this.page).toHaveURL("/webtables")
    }

    public async addNewRecordToTable(firstName: string, lastName: string, email: string, age: string, salary: string, department: string){
        await this.addRecordButton.click();
        await expect(this.registrationForm).toBeVisible();
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.emailInput.fill(email);
        await this.ageInput.fill(age);
        await this.salaryInput.fill(salary);
        await this.departmentinput.fill(department);
        await this.submitForm.click();
    }

    public async verifyRecordAdded(firstName: string, lastName: string, email: string) {
        console.log(`Verifying record is present: ${firstName} ${lastName} ${email}`);
        const targetRow = await this.findRowByData(firstName, lastName, email);
        await expect(targetRow).toHaveCount(1);
    }    

    public async findRowByData(firstName: string, lastName: string, email: string): Promise<Locator> {
        const targetRow = this.tablerow.filter({
            hasText: firstName
        }).filter({
            hasText: lastName  
        }).filter({
            hasText: email
        });
        return targetRow;
    }

    public async deleteRecordByData(firstName: string, lastName: string, email: string) {
        console.log(`Looking for record to delete: ${firstName} ${lastName} ${email}`);
        const targetRow = await this.findRowByData(firstName, lastName, email);
        await expect(targetRow).toBeVisible();
        const deleteButton = targetRow.locator('[title="Delete"]');
        await expect(deleteButton).toBeVisible();
        console.log(`Deleting record: ${firstName} ${lastName} ${email}`);
        await deleteButton.click();
    }

    public async verifyRecordDeleted(firstName: string, lastName: string, email: string) {
        console.log(`Verifying record is deleted: ${firstName} ${lastName} ${email}`);
        const targetRow = await this.findRowByData(firstName, lastName, email);
        await expect(targetRow).toHaveCount(0);
    }

    
}