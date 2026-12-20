import { useEffect, useState } from "react"
import TextField from "@mui/material/TextField"
import Stack from "@mui/material/Stack"

import QRWorkspace from "@ui/components/layout/QRWorkspace"
import { useDispatch, useTranslation } from "@ui/hooks"
import { setCommon } from "@ui/store/slices/commonSlice"
import { emailPayload, phonePayload, profileUrl, type SocialProfile } from "../../../../qr/payloads"
import SocialFields from "./SocialFields"

type ContactType = "whatsapp" | "phone" | "sms" | "email" | "social"

const Contact = ({ type }: { type: ContactType }) => {
    const { t } = useTranslation()
    const dispatch = useDispatch()
    const [recipient, setRecipient] = useState("")
    const [subject, setSubject] = useState("")
    const [message, setMessage] = useState("")
    const [profile, setProfile] = useState<SocialProfile>({ network: "Instagram", username: "" })
    const email = type === "email"
    const text = type === "social" ? profileUrl(profile) : email ? emailPayload(recipient, subject, message) : phonePayload(type, recipient, message)
    const invalid = !!recipient && !text

    useEffect(() => {
        dispatch(setCommon({ text, canShow: !!text }))
    }, [text, dispatch])

    return (
        <QRWorkspace>
            <Stack spacing={2}>
                {type === "social" ? (
                    <SocialFields profile={profile} onChange={setProfile} />
                ) : (
                    <TextField
                        label={t(email ? "qrTypes.contact.recipient" : "qrTypes.contact.phone")}
                        type={email ? "email" : "tel"}
                        placeholder={email ? t("general.emailPlaceholder") : "+54 9 11 5555 1234"}
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        size="small"
                        required
                        fullWidth
                        error={invalid}
                        helperText={
                            invalid ? t(email ? "qrTypes.contact.invalidEmail" : "qrTypes.contact.invalidPhone") : type === "whatsapp" ? t("qrTypes.contact.international") : ""
                        }
                    />
                )}
                {email && <TextField label={t("qrTypes.contact.subject")} value={subject} onChange={(e) => setSubject(e.target.value)} fullWidth size="small" />}
                {(email || type === "whatsapp" || type === "sms") && (
                    <TextField label={t("qrTypes.contact.message")} multiline rows={3} size="small" value={message} onChange={(e) => setMessage(e.target.value)} fullWidth />
                )}
            </Stack>
        </QRWorkspace>
    )
}

export default Contact
