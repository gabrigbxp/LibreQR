import { ChangeEvent, useEffect } from "react"
import Divider from "@mui/material/Divider"
import Grid from "@mui/material/Grid"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"

import AddIcon from "@mui/icons-material/Add"
import CloseIcon from "@mui/icons-material/Close"
import Button from "@mui/material/Button"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import { vCardPayload } from "../../../../qr/payloads"
import SocialFields from "./SocialFields"
import QRWorkspace from "@ui/components/layout/QRWorkspace"
import { useTranslation } from "@ui/hooks"
import type { CommonState } from "@ui/store/slices/commonSlice"
import type { VCardState, ContactField } from "@ui/store/slices/vCardSlice"
import vCardSelector from "@ui/store/connectors/vCardConnect"

interface VCardProps extends Partial<VCardState> {
    actions?: {
        setCommon: (state: Partial<CommonState>) => void
        setVCard: (state: Partial<VCardState>) => void
        setVCardAddress: (state: Partial<VCardState["address"]>) => void
    }
}

const VCard = ({ firstName, lastName, organization, title, phone, email, website, address, note, contacts = [], actions }: VCardProps) => {
    const { t } = useTranslation()

    const text = vCardPayload({ firstName, lastName, organization, title, phone, email, website, address, note, contacts })
    useEffect(() => {
        actions?.setCommon({ text, canShow: !!text })
    }, [text, actions])

    const addContact = (type: ContactField["type"]) => {
        const id = crypto.getRandomValues(new Uint32Array(2)).join("-")
        const field: ContactField = type === "social" ? { type, id, value: "", network: "Instagram" } : { type, id, value: "" }
        actions?.setVCard({ contacts: [...contacts, field] })
    }
    const updateContact = (field: ContactField) => {
        actions?.setVCard({ contacts: contacts.map((item) => (item.id === field.id ? field : item)) })
    }

    const handleChange = (field: keyof VCardState) => (event: ChangeEvent<HTMLInputElement>) => {
        actions?.setVCard({ [field]: event.target.value })
    }

    const handleAddressChange = (field: keyof NonNullable<VCardState["address"]>) => (event: ChangeEvent<HTMLInputElement>) => {
        actions?.setVCardAddress({ [field]: event.target.value })
    }

    return (
        <QRWorkspace>
            <Grid size={12}>
                <Typography variant="h6" gutterBottom>
                    {t("qrTypes.vcard.title")}
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ marginBottom: 2 }}>
                    {t("qrTypes.vcard.description")}
                </Typography>
                <Divider sx={{ mb: 2 }} />
            </Grid>
            <Grid container spacing={2}>
                <Grid container size={12} spacing={2} sx={{ alignItems: "flex-end" }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="subtitle1" gutterBottom>
                            {t("qrTypes.vcard.personalInfo")}
                        </Typography>
                        <TextField label={t("qrTypes.vcard.firstName")} variant="outlined" size="small" value={firstName} onChange={handleChange("firstName")} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField label={t("qrTypes.vcard.lastName")} variant="outlined" size="small" value={lastName} onChange={handleChange("lastName")} fullWidth />
                    </Grid>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField label={t("qrTypes.vcard.organization")} variant="outlined" size="small" value={organization} onChange={handleChange("organization")} fullWidth />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField label={t("qrTypes.vcard.position")} variant="outlined" size="small" value={title} onChange={handleChange("title")} fullWidth />
                </Grid>
                <Grid container size={12} spacing={2} sx={{ alignItems: "flex-end" }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="subtitle1" gutterBottom>
                            {t("qrTypes.vcard.contactInfo")}
                        </Typography>
                        <TextField label={t("qrTypes.vcard.phone")} variant="outlined" size="small" type="tel" value={phone} onChange={handleChange("phone")} fullWidth />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField label={t("qrTypes.vcard.email")} variant="outlined" size="small" type="email" value={email} onChange={handleChange("email")} fullWidth />
                    </Grid>
                </Grid>
                {contacts.map((field) => (
                    <Grid size={12} key={field.id}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
                            {field.type === "social" ? (
                                <SocialFields
                                    profile={{ network: field.network, username: field.value }}
                                    onChange={(p) => updateContact({ ...field, network: p.network, value: p.username })}
                                />
                            ) : (
                                <TextField
                                    fullWidth
                                    type={field.type === "phone" ? "tel" : "email"}
                                    size="small"
                                    label={t(field.type === "phone" ? "qrTypes.vcard.phone" : "qrTypes.vcard.email")}
                                    value={field.value}
                                    onChange={(e) => updateContact({ ...field, value: e.target.value })}
                                />
                            )}
                            <IconButton aria-label={t("qrTypes.vcard.remove")} onClick={() => actions?.setVCard({ contacts: contacts.filter((c) => c.id !== field.id) })}>
                                <CloseIcon />
                            </IconButton>
                        </Stack>
                    </Grid>
                ))}
                <Grid size={12} sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    <Button size="small" startIcon={<AddIcon />} onClick={() => addContact("phone")}>
                        {t("qrTypes.vcard.addPhone")}
                    </Button>
                    <Button size="small" startIcon={<AddIcon />} onClick={() => addContact("email")}>
                        {t("qrTypes.vcard.addEmail")}
                    </Button>
                    <Button size="small" startIcon={<AddIcon />} onClick={() => addContact("social")}>
                        {t("qrTypes.vcard.addSocial")}
                    </Button>
                </Grid>
                <Grid size={12}>
                    <TextField
                        label={t("qrTypes.vcard.website")}
                        variant="outlined"
                        size="small"
                        type="url"
                        value={website}
                        onChange={handleChange("website")}
                        placeholder={t("general.websitePlaceholder")}
                        fullWidth
                    />
                </Grid>
                <Grid size={12}>
                    <Typography variant="subtitle1" gutterBottom>
                        {t("qrTypes.vcard.address")}
                    </Typography>
                    <TextField label={t("qrTypes.vcard.street")} variant="outlined" size="small" value={address?.street} onChange={handleAddressChange("street")} fullWidth />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField label={t("qrTypes.vcard.city")} variant="outlined" size="small" value={address?.city} onChange={handleAddressChange("city")} fullWidth />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField label={t("qrTypes.vcard.state")} variant="outlined" size="small" value={address?.state} onChange={handleAddressChange("state")} fullWidth />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField label={t("qrTypes.vcard.zipCode")} variant="outlined" size="small" value={address?.zipCode} onChange={handleAddressChange("zipCode")} fullWidth />
                </Grid>
                <Grid size={12}>
                    <TextField label={t("qrTypes.vcard.country")} variant="outlined" size="small" value={address?.country} onChange={handleAddressChange("country")} fullWidth />
                </Grid>
                <Grid size={12}>
                    <Typography gutterBottom variant="subtitle1">
                        {t("qrTypes.vcard.additionalInfo")}
                    </Typography>
                    <TextField label={t("qrTypes.vcard.notes")} variant="outlined" size="small" multiline rows={2} value={note} onChange={handleChange("note")} fullWidth />
                </Grid>
            </Grid>
            <Grid size={12}>
                <Typography variant="caption" color="textSecondary">
                    {t("qrTypes.vcard.requiredFields")}
                </Typography>
            </Grid>
        </QRWorkspace>
    )
}

export default vCardSelector(VCard)
