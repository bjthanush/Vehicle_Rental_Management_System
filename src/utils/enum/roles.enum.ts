export enum UserRole {
    OWNER = 1,
    ADMIN = 2,
    MANAGER = 3,
    USER = 4
}

export const createAccountRoles = [UserRole.OWNER, UserRole.ADMIN];
export const displayAccountRoles = [UserRole.OWNER, UserRole.ADMIN, UserRole.MANAGER, UserRole.USER];
export const updateAccountPrivilege = [UserRole.OWNER, UserRole.ADMIN];
export const deleteAccountPrivilege = [UserRole.OWNER, UserRole.ADMIN];

export const displayVehicleRoles = [UserRole.OWNER, UserRole.ADMIN];
export const exportVehicleRoles = [UserRole.OWNER, UserRole.ADMIN];
export const createVehicleRoles = [UserRole.OWNER, UserRole.ADMIN];
export const deleteVehicleRoles = [UserRole.OWNER, UserRole.ADMIN];
export const updateVehicleRoles = [UserRole.OWNER, UserRole.ADMIN];

export const adjustBillingRoles = [UserRole.OWNER, UserRole.ADMIN];