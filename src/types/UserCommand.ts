export interface AppInfo {
    user_code: string;
    avatar: string | null;
    user_command?: any[] | null;
    name: string;
    login_name: string
    is_first_login: boolean;
    contract_number: string;
    is_biometric_supported: boolean;
    is_smart_otp_active: boolean;
    is_login: boolean;
    user_banner: string;
    currency_code: string;
    refresh_token: string;
}