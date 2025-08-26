import { tableTest as test } from "../fixtures/tablePage.fixture";
import userData from "../testData/auth.json"
import TablePage from "../pages/TablePage";



test("Validate User can add an entry into the table",{tag: ["@regression", "@webtables"]},async({TablePage})=>{
    await TablePage.assertWebTablesPagePresent();
    await TablePage.addNewRecordToTable(userData.UserData1.firstName,userData.UserData1.lastName, userData.UserData1.email,userData.UserData1.age,
        userData.UserData1.salary,userData.UserData1.department);
    await TablePage.verifyRecordAdded(userData.UserData1.firstName,userData.UserData1.lastName, userData.UserData1.email);
});

test("Validate User can add multiple entries into the table",{tag: ["@regression", "@webtables"]}, async({TablePage})=>{
    await TablePage.assertWebTablesPagePresent();
    await TablePage.addNewRecordToTable(userData.UserData1.firstName,userData.UserData1.lastName, userData.UserData1.email,userData.UserData1.age,
        userData.UserData1.salary,userData.UserData1.department);
    await TablePage.addNewRecordToTable(userData.UserData2.firstName,userData.UserData2.lastName, userData.UserData2.email,userData.UserData2.age,
        userData.UserData2.salary,userData.UserData2.department);
    await TablePage.addNewRecordToTable(userData.UserData3.firstName,userData.UserData3.lastName, userData.UserData3.email,userData.UserData3.age,
        userData.UserData3.salary,userData.UserData3.department);
    await TablePage.verifyRecordAdded(userData.UserData3.firstName,userData.UserData3.lastName, userData.UserData3.email);
});

test("Negative: Validate User can delete  entries from the table",{tag: ["@regression", "@webtables"]}, async({TablePage})=>{
    await TablePage.assertWebTablesPagePresent();
    await TablePage.addNewRecordToTable(userData.UserData1.firstName,userData.UserData1.lastName, userData.UserData1.email,userData.UserData1.age,
        userData.UserData1.salary,userData.UserData1.department);
    await TablePage.addNewRecordToTable(userData.UserData2.firstName,userData.UserData2.lastName, userData.UserData2.email,userData.UserData2.age,
        userData.UserData2.salary,userData.UserData2.department);
    await TablePage.addNewRecordToTable(userData.UserData3.firstName,userData.UserData3.lastName, userData.UserData3.email,userData.UserData3.age,
        userData.UserData3.salary,userData.UserData3.department);
    await TablePage.deleteRecordByData(userData.UserData2.firstName,userData.UserData2.lastName, userData.UserData2.email);
    await TablePage.verifyRecordDeleted(userData.UserData2.firstName,userData.UserData2.lastName, userData.UserData2.email);
});


