// import { PrismaClient } from '@prisma/client';
// import { writeFileSync } from 'fs';
// import { join } from 'path';

// const prisma = new PrismaClient();

// // Define types for better type safety
// interface UserAnalysisData {
//   user_id: bigint;
//   username: string;
//   full_name: string;
//   email: string;
//   account_status: {
//     is_deleted: boolean;
//     enabled: boolean;
//     nonlocked: boolean;
//   };
//   password_info: {
//     last_updated: Date;
//     never_expires: boolean;
//     cannot_change: boolean;
//   };
//   roles: Array<{
//     role_id: bigint;
//     role_name: string;
//     role_description: string;
//     role_disabled: boolean;
//   }>;
//   phones: Array<{
//     phone_id: number;
//     country_id: number;
//     phone_number: string;
//     order: number;
//   }>;
//   analysis_metadata: {
//     total_roles: number;
//     total_phones: number;
//     is_active_user: boolean;
//     has_admin_role: boolean;
//     has_multiple_phones: boolean;
//     account_security_score: number;
//     created_at?: Date;
//     updated_at?: Date;
//   };
// }

// interface AttachmentsData {
//   metadata: {
//     created_at: string;
//     data_source: string;
//     purpose: string;
//     total_records: number;
//     schema_version: string;
//   };
//   summary_statistics: {
//     total_users: number;
//     active_users: number;
//     deleted_users: number;
//     users_with_multiple_phones: number;
//     admin_users: number;
//     role_distribution: Record<string, number>;
//     phone_country_distribution: Record<string, number>;
//     avg_security_score: number;
//   };
//   user_data: UserAnalysisData[];
// }

// async function createAttachmentsData(): Promise<AttachmentsData | null> {
//   try {
//     console.log('🔄 Fetching user data with relationships...');
    
//     // Fetch all data with proper error handling
//     // Fixed: Use the correct relationship names based on your schema
//     const completeUserData = await prisma.appUser.findMany({
//       include: {
//         // Based on your seed file, the relationship should be appUserRoles
//         appUserRoles: {
//           include: {
//             role: true
//           }
//         },
//         // Based on your seed file, the relationship should be userPhones
//         userPhones: {
//           orderBy: {
//             order_index: 'asc'
//           }
//         }
//       },
//       orderBy: {
//         id: 'asc'
//       }
//     });

//     if (completeUserData.length === 0) {
//       console.warn('⚠️  No user data found in database');
//       return null;
//     }

//     console.log(`📊 Processing ${completeUserData.length} users...`);

//     // Transform data for attachments analysis
//     const attachmentsData: UserAnalysisData[] = completeUserData.map(user => {
//       const securityScore = calculateSecurityScore(user);
      
//       return {
//         user_id: user.id,
//         username: user.username,
//         full_name: `${user.firstname} ${user.lastname}`.trim(),
//         email: user.email,
//         account_status: {
//           is_deleted: user.is_deleted,
//           enabled: user.enabled,
//           nonlocked: user.nonlocked
//         },
//         password_info: {
//           last_updated: user.last_time_password_updated,
//           never_expires: user.password_never_expires,
//           cannot_change: user.cannot_change_password
//         },
//         // Fixed: Use the correct relationship name
//         roles: user.appUserRoles.map(userRole => ({
//           role_id: userRole.role.id,
//           role_name: userRole.role.name,
//           role_description: userRole.role.description,
//           role_disabled: userRole.role.is_disabled
//         })),
//         phones: user.userPhones.map(phone => ({
//           phone_id: phone.id,
//           country_id: phone.phone_country_id,
//           phone_number: phone.phone,
//           order: phone.order_index
//         })),
//         analysis_metadata: {
//           // Fixed: Use the correct relationship name
//           total_roles: user.appUserRoles.length,
//           total_phones: user.userPhones.length,
//           is_active_user: user.enabled && !user.is_deleted && user.nonlocked,
//           // Fixed: Use the correct relationship name
//           has_admin_role: user.appUserRoles.some(r => r.role.name === 'ADMIN'),
//           has_multiple_phones: user.userPhones.length > 1,
//           account_security_score: securityScore
//         }
//       };
//     });

//     // Create comprehensive summary statistics
//     const summaryStats = {
//       total_users: attachmentsData.length,
//       active_users: attachmentsData.filter(u => u.analysis_metadata.is_active_user).length,
//       deleted_users: attachmentsData.filter(u => u.account_status.is_deleted).length,
//       users_with_multiple_phones: attachmentsData.filter(u => u.analysis_metadata.has_multiple_phones).length,
//       admin_users: attachmentsData.filter(u => u.analysis_metadata.has_admin_role).length,
//       role_distribution: getRoleDistribution(attachmentsData),
//       phone_country_distribution: getPhoneCountryDistribution(attachmentsData),
//       avg_security_score: Math.round(
//         attachmentsData.reduce((sum, u) => sum + u.analysis_metadata.account_security_score, 0) / attachmentsData.length
//       )
//     };

//     // Create the final attachments object
//     const attachments: AttachmentsData = {
//       metadata: {
//         created_at: new Date().toISOString(),
//         data_source: 'Combined AppUser, Role, AppUserRole, UserPhone tables',
//         purpose: 'Test analysis dataset with complete user information and relationships',
//         total_records: attachmentsData.length,
//         schema_version: '1.0'
//       },
//       summary_statistics: summaryStats,
//       user_data: attachmentsData
//     };

//     // Display summary to console
//     console.log('\n📈 SUMMARY STATISTICS:');
//     console.log(`Total Users: ${summaryStats.total_users}`);
//     console.log(`Active Users: ${summaryStats.active_users}`);
//     console.log(`Deleted Users: ${summaryStats.deleted_users}`);
//     console.log(`Users with Multiple Phones: ${summaryStats.users_with_multiple_phones}`);
//     console.log(`Admin Users: ${summaryStats.admin_users}`);
//     console.log(`Average Security Score: ${summaryStats.avg_security_score}/100`);
//     console.log('\nRole Distribution:', summaryStats.role_distribution);
//     console.log('Phone Country Distribution:', summaryStats.phone_country_distribution);

//     // Save to file with proper error handling
//     const fileName = 'attachments_data.json';
//     const filePath = join(process.cwd(), fileName);
    
//     try {
//       writeFileSync(filePath, JSON.stringify(attachments, (key, value) => 
//         typeof value === 'bigint' ? value.toString() : value, 2));
//       console.log(`\n✅ Attachments data saved to ${fileName}`);
//     } catch (writeError) {
//       console.error('❌ Error writing file:', writeError);
//     }

//     return attachments;

//   } catch (error) {
//     console.error('❌ Error creating attachments data:', error);
//     return null;
//   }
// }

// // Helper function to calculate security score (0-100)
// function calculateSecurityScore(user: any): number {
//   let score = 0;
  
//   // Basic account status (60 points total)
//   if (user.enabled) score += 20;
//   if (user.nonlocked) score += 20;
//   if (!user.is_deleted) score += 20;
  
//   // Password security (40 points total)
//   if (!user.password_never_expires) score += 20;
//   if (!user.cannot_change_password) score += 20;
  
//   return score;
// }

// // Helper function to get role distribution
// function getRoleDistribution(attachmentsData: UserAnalysisData[]): Record<string, number> {
//   const roleCount: Record<string, number> = {};
  
//   attachmentsData.forEach(user => {
//     user.roles.forEach(role => {
//       roleCount[role.role_name] = (roleCount[role.role_name] || 0) + 1;
//     });
//   });
  
//   return roleCount;
// }

// // Helper function to get phone country distribution
// function getPhoneCountryDistribution(attachmentsData: UserAnalysisData[]): Record<string, number> {
//   const countryCount: Record<string, number> = {};
  
//   attachmentsData.forEach(user => {
//     user.phones.forEach(phone => {
//       const countryId = phone.country_id.toString();
//       countryCount[countryId] = (countryCount[countryId] || 0) + 1;
//     });
//   });
  
//   return countryCount;
// }

// // Main execution
// async function main() {
//   try {
//     console.log('🚀 Starting attachments data generation...');
    
//     const result = await createAttachmentsData();
    
//     if (result) {
//       console.log('🎉 Attachments data generation completed successfully!');
//     } else {
//       console.log('⚠️  No data was generated');
//       process.exit(1);
//     }
    
//   } catch (error) {
//     console.error('❌ Fatal error:', error);
//     process.exit(1);
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// // Run the script
// if (require.main === module) {
//   main();
// }

// export { createAttachmentsData, type AttachmentsData, type UserAnalysisData };