import type {AdminUser} from '../services/admin-auth';

export function adminLanding(user:Pick<AdminUser,'isSuperAdmin'|'permissions'>){
 if(user.isSuperAdmin)return '/dashboard' as const;
 if(user.permissions.includes('support.manage'))return '/support' as const;
 if(user.permissions.includes('complaints.manage'))return '/complaints' as const;
 if(user.permissions.includes('consultations.manage'))return '/consultation' as const;
 if(user.permissions.includes('drivers.view'))return '/drivers' as const;
 if(user.permissions.includes('drivers.office.register'))return '/driver-registration' as const;
 return '/dashboard' as const;
}
