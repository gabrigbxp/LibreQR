import TextField from "@mui/material/TextField"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"

import { useTranslation } from "@ui/hooks"
import { networks, profileUrl, type SocialProfile } from "../../../../qr/payloads"

interface SocialFieldsProps {
    profile: SocialProfile
    onChange: (profile: SocialProfile) => void
}

const SocialFields = ({ profile, onChange }: SocialFieldsProps) => {
    const { t } = useTranslation()
    const url = profileUrl(profile)
    const invalid = !!profile.username && !url

    return (
        <Stack spacing={2} direction={{ xs: "column", sm: "row" }} sx={{ flex: 1, minWidth: 0 }}>
            <TextField
                select
                size="small"
                label={t("qrTypes.contact.network")}
                value={profile.network}
                sx={{ minWidth: 165 }}
                onChange={(e) => onChange({ ...profile, network: e.target.value as SocialProfile["network"] })}
            >
                {Object.keys(networks).map((name) => (
                    <MenuItem value={name} key={name}>
                        {name}
                    </MenuItem>
                ))}
            </TextField>
            <TextField
                fullWidth
                size="small"
                label={t("qrTypes.contact.username")}
                placeholder="@libreqr"
                value={profile.username}
                onChange={(e) => onChange({ ...profile, username: e.target.value })}
                error={invalid}
                helperText={invalid ? t("qrTypes.contact.invalidUsername") : url || networks[profile.network]}
                sx={{ "& .MuiFormHelperText-root": { overflowWrap: "anywhere" } }}
            />
        </Stack>
    )
}

export default SocialFields
