import { ChangeEvent } from "react"
import Button from "@mui/material/Button"
import { suggestHttps } from "../../../../qr/payloads"
import Grid from "@mui/material/Grid"
import TextField from "@mui/material/TextField"

import QRWorkspace from "@ui/components/layout/QRWorkspace"
import urlOrTextSelector from "@ui/store/connectors/urlOrTextConnect"
import { useTranslation } from "@ui/hooks"
import type { CommonState } from "@ui/store/slices/commonSlice"

interface UrlOrTextProps extends Partial<CommonState> {
    actions?: {
        setCommon: (state: Partial<CommonState>) => void
    }
}

const UrlOrText = ({ text, actions }: UrlOrTextProps) => {
    const { t } = useTranslation()

    const suggestion = suggestHttps(text || "")
    const handleOnChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const newText = event.target.value
        actions?.setCommon({ text: newText, canShow: true })
    }

    return (
        <QRWorkspace>
            <Grid size={12}>
                <TextField
                    label={t("qrTypes.urlOrText.content")}
                    variant="outlined"
                    size="small"
                    value={text || ""}
                    onChange={handleOnChange}
                    fullWidth
                    multiline
                    rows={3}
                    placeholder={t("qrTypes.urlOrText.placeholder")}
                />
                {suggestion && (
                    <Button size="small" sx={{ mt: 1, textTransform: "none", overflowWrap: "anywhere" }} onClick={() => actions?.setCommon({ text: suggestion, canShow: true })}>
                        {t("qrTypes.urlOrText.useHttps", { url: suggestion })}
                    </Button>
                )}
            </Grid>
        </QRWorkspace>
    )
}

export default urlOrTextSelector(UrlOrText)
