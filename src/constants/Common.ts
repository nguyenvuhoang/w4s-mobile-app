export const MaxTransactionCode = 8;
export const OTPTYPE = {
    VERIFYLOGIN: "VERIFYLOGIN",
    RESETPASSWORD: "RESETPASSWORD",
    RESETPASSWORDOTP: "RESETPASSWORDOTP",
}

export const AUTHENTYPE = {
    PASSWORD: "PASSWORD",
    FINGERPRINT: "FINGERPRINT",
    FACEID: "FACEID",
    SMSOTP: "SMSOTP"
}
export const AccountType = {
    LOANACCOUNT: "LN",
    DEMANDACCOUNT: "DD",
    SAVINGACCOUNT: "FD",
    WALLETACCOUNT: "WAL",
}

export const ChannelId = {
    Mobile: "MB",
}

export const OTPChannel = {
    SMS: "SMS",
    ZALO: "ZALO",
    MAIL: "MAIL"
}

export const OtpConfig = {
    timeStep: 30
}