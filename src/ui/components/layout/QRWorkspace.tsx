import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import FormControlLabel from "@mui/material/FormControlLabel"
import FormGroup from "@mui/material/FormGroup"
import Grid from "@mui/material/Grid"
import IconButton from "@mui/material/IconButton"
import MenuItem from "@mui/material/MenuItem"
import Modal from "@mui/material/Modal"
import Paper from "@mui/material/Paper"
import Slider from "@mui/material/Slider"
import Stack from "@mui/material/Stack"
import Switch from "@mui/material/Switch"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import CloseIcon from "@mui/icons-material/Close"
import HelpIcon from "@mui/icons-material/Help"
import Image from "@mui/icons-material/Image"
import PaletteIcon from "@mui/icons-material/Palette"
import QrCodeIcon from "@mui/icons-material/QrCode"
import SettingsIcon from "@mui/icons-material/Settings"
import { useDropzone } from "react-dropzone"

import ColorPickerField from "@ui/components/common/ColorPickerField"
import { useDispatch, useSelector, useTranslation } from "@ui/hooks"
import { setCommon } from "@ui/store/slices/commonSlice"
import { isWeb } from "@utils/environment"
import { preview, readLogo, type QRPreview } from "../../../qr/preview"
import createFile from "../../../qr/createFile"
import AdvanceSettings from "./AdvanceSettings"

interface QRWorkspaceProps {
    children?: ReactNode
}

const QRWorkspace = ({ children }: QRWorkspaceProps) => {
    const {
        canShow,
        characterLimit,
        moduleColor,
        errorCorrectionLevel,
        hasLogo,
        backgroudnColor,
        logoContent,
        logoRadius,
        margin,
        maskPattern,
        format,
        scale,
        size,
        text,
        version,
    } = useSelector((state) => state.common)
    const dispatch = useDispatch()
    const { t } = useTranslation()
    const [isCharacterLimitModalOpen, setIsCharacterLimitModalOpen] = useState(false)
    const [logoStatus, setLogoStatus] = useState<"loading" | "error" | "idle">("idle")
    const [saveError, setSaveError] = useState(false)
    const [saving, setSaving] = useState(false)
    const uploadIdRef = useRef(0)

    const handleFileChange = async ([file]: File[]) => {
        const id = ++uploadIdRef.current
        setLogoStatus("loading")
        dispatch(setCommon({ logoContent: null }))
        try {
            const content = await readLogo(file)
            if (id !== uploadIdRef.current) return
            dispatch(setCommon({ logoContent: content }))
            setLogoStatus("idle")
        } catch {
            if (id === uploadIdRef.current) setLogoStatus("error")
        }
    }

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDropAccepted: handleFileChange,
        onDropRejected: () => {
            uploadIdRef.current++
            setLogoStatus("error")
        },
        accept: { "image/*": [] },
        multiple: false,
    })

    const options = useMemo(() => {
        if (!text || !canShow || (hasLogo && logoStatus !== "idle")) return null
        return { text, size, margin, moduleColor, backgroudnColor, maskPattern, version, scale, errorCorrectionLevel, logoContent: hasLogo ? logoContent : null, logoRadius }
    }, [text, canShow, size, margin, moduleColor, backgroudnColor, maskPattern, version, scale, errorCorrectionLevel, hasLogo, logoContent, logoRadius, logoStatus])

    const [result, setResult] = useState<{ options: typeof options; qr?: QRPreview; url?: string }>()
    const current = options && result?.options === options ? result : null
    const qr = current?.qr

    useEffect(() => {
        if (!options) return
        let active = true
        let url: string | undefined
        const timer = setTimeout(async () => {
            try {
                const qr = await preview(options)
                if (!active) return
                url = URL.createObjectURL(qr.png)
                setResult({ options, qr, url })
            } catch {
                if (active) setResult({ options })
            }
        }, 250)
        return () => {
            active = false
            clearTimeout(timer)
            if (url) URL.revokeObjectURL(url)
        }
    }, [options])

    const handleClickGenerateQr = async () => {
        if (!qr || saving) return
        setSaving(true)
        setSaveError(false)
        try {
            await createFile(qr, format)
        } catch {
            setSaveError(true)
        } finally {
            setSaving(false)
        }
    }

    const handleChangeSize = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const newSize = +event.target.value
        if (Number.isInteger(newSize)) dispatch(setCommon({ size: Math.min(3000, Math.max(100, newSize)) }))
    }
    const handleChangeRadius = (_: Event, value: number | number[]) => dispatch(setCommon({ logoRadius: +value }))

    const currentLength = text.length
    const isNearLimit = currentLength > characterLimit * 0.8
    const isAtLimit = currentLength >= characterLimit

    return (
        <Grid container spacing={3}>
            <Grid size={12}>
                <Paper sx={{ p: 2, bgcolor: "background.default" }}>
                    <Typography variant="caption" color={isAtLimit ? "error" : isNearLimit ? "warning" : "textSecondary"}>
                        {t("general.characterCount", { current: currentLength, limit: characterLimit })}
                    </Typography>
                    <IconButton onClick={() => setIsCharacterLimitModalOpen(true)} size="small">
                        <HelpIcon fontSize="small" />
                    </IconButton>
                    <Modal open={isCharacterLimitModalOpen} onClose={() => setIsCharacterLimitModalOpen(false)}>
                        <Box sx={{ maxWidth: 400, mx: "auto", my: "20vh", borderRadius: 1, bgcolor: "background.paper", p: 2, position: "relative" }}>
                            <Typography variant="h6">{t("general.characterLimit")}</Typography>
                            <Typography variant="body2">{t("general.characterLimitDescription")}</Typography>
                            <IconButton onClick={() => setIsCharacterLimitModalOpen(false)} sx={{ position: "absolute", top: 0, right: 0 }}>
                                <CloseIcon />
                            </IconButton>
                        </Box>
                    </Modal>
                </Paper>
            </Grid>
            <Grid size={12}>
                <Card>
                    <CardContent>{children}</CardContent>
                </Card>
            </Grid>
            <Grid size={12}>
                <Card>
                    <CardContent>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                            <SettingsIcon color="primary" />
                            <Typography variant="h6">{t("qr.basicSettings")}</Typography>
                        </Box>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    label={t("qr.size")}
                                    variant="outlined"
                                    value={size}
                                    onChange={handleChangeSize}
                                    type="number"
                                    size="small"
                                    fullWidth
                                    slotProps={{
                                        htmlInput: {
                                            step: 1,
                                            min: 100,
                                            max: 3000,
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    label={t("qr.margin")}
                                    variant="outlined"
                                    value={margin}
                                    onChange={(e) => {
                                        const newMargin = +e.target.value
                                        if (Number.isInteger(newMargin) && newMargin >= 0 && newMargin <= 10) {
                                            dispatch(setCommon({ margin: newMargin }))
                                        }
                                    }}
                                    type="number"
                                    size="small"
                                    fullWidth
                                    helperText={t("qr.marginHelper")}
                                    error={!margin}
                                    slotProps={{
                                        htmlInput: {
                                            min: 0,
                                            max: 10,
                                        },
                                    }}
                                />
                            </Grid>
                            {!margin && (
                                <Grid size={12}>
                                    <Alert severity="warning">
                                        <strong>{t("general.warning")}:</strong> {t("general.margin0")}
                                    </Alert>
                                </Grid>
                            )}
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
            <Grid size={12}>
                <Card>
                    <CardContent>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                            <PaletteIcon color="primary" />
                            <Typography variant="h6">{t("qr.colors")}</Typography>
                        </Box>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <ColorPickerField
                                    label={t("qr.moduleColor")}
                                    value={moduleColor}
                                    onChange={(color) => dispatch(setCommon({ moduleColor: color }))}
                                    helperText={""}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <ColorPickerField
                                    label={t("qr.backgroudnColor")}
                                    value={backgroudnColor}
                                    onChange={(color) => dispatch(setCommon({ backgroudnColor: color }))}
                                    helperText={""}
                                />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
            <Grid size={12}>
                <Card>
                    <CardContent>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                            <Image color="primary" />
                            <Typography variant="h6">{t("qr.logo")}</Typography>
                        </Box>
                        <FormGroup>
                            <FormControlLabel
                                control={<Switch onChange={(_, checked) => dispatch(setCommon({ hasLogo: checked }))} checked={hasLogo} />}
                                label={t("qr.includeLogo")}
                            />
                        </FormGroup>
                        {hasLogo && (
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid size={{ xs: 12, sm: 8 }}>
                                    <Box {...getRootProps()}>
                                        <Button role="button" variant="outlined" startIcon={<Image />} fullWidth sx={{ py: 2 }}>
                                            {isDragActive ? t("qr.dropLogoActive") : t("qr.dropLogo")}
                                            <input {...getInputProps()} />
                                        </Button>
                                    </Box>
                                </Grid>
                                {logoContent && (
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            {t("qr.roundCorner")}
                                        </Typography>
                                        <Stack spacing={2} direction="row" sx={{ alignItems: "center" }}>
                                            <Box component="span" sx={{ fontSize: "0.75rem" }}>
                                                0%
                                            </Box>
                                            <Slider aria-label={t("qr.radiusLabel")} value={logoRadius} onChange={handleChangeRadius} min={0} max={100} />
                                            <Box component="span" sx={{ fontSize: "0.75rem" }}>
                                                100%
                                            </Box>
                                        </Stack>
                                    </Grid>
                                )}
                            </Grid>
                        )}
                        {hasLogo && logoStatus === "error" && (
                            <Alert severity="error" sx={{ mt: 1 }}>
                                {t("qr.logoError")}
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            </Grid>
            <Grid size={12}>
                <Card>
                    <CardContent>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                            <QrCodeIcon color="primary" />
                            <Typography variant="h6">{t("general.preview")}</Typography>
                        </Box>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                minHeight: 200,
                                bgcolor: "background.default",
                                borderRadius: 2,
                                position: "relative",
                                py: 2,
                            }}
                        >
                            {qr ? (
                                <img src={current?.url} alt={t("general.preview")} style={{ display: "block", maxWidth: "100%", height: "auto" }} />
                            ) : current ? (
                                <Alert severity="error">{t("qr.renderError")}</Alert>
                            ) : (
                                <Typography variant="body2">{t(options || (hasLogo && logoStatus === "loading") ? "qr.checking" : "qr.previewMessage")}</Typography>
                            )}
                        </Box>
                        {qr && (
                            <Alert sx={{ mt: 2 }} severity={qr.verified ? "success" : "warning"} role="status">
                                {t(qr.verified ? "qr.verified" : "qr.unverified")}
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            </Grid>
            <AdvanceSettings />
            <Grid size={12}>
                <Paper sx={{ p: 2, textAlign: "center" }}>
                    <Stack spacing={2} direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "center", alignItems: "stretch" }}>
                        <TextField
                            select
                            size="small"
                            label={t("qr.format")}
                            value={format}
                            sx={{ minWidth: 210 }}
                            onChange={(e) => dispatch(setCommon({ format: e.target.value === "svg" ? "svg" : "png" }))}
                        >
                            <MenuItem value="png">PNG</MenuItem>
                            <MenuItem value="svg">SVG</MenuItem>
                        </TextField>
                        <Button
                            disabled={!qr || saving}
                            variant="contained"
                            onClick={handleClickGenerateQr}
                            size="large"
                            startIcon={<QrCodeIcon />}
                            sx={{ minWidth: 200, py: 1.5 }}
                        >
                            {t(isWeb() ? "general.downloadQr" : "general.generateQr")}
                        </Button>
                    </Stack>
                    {saveError && (
                        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setSaveError(false)}>
                            {t("qr.saveError")}
                        </Alert>
                    )}
                </Paper>
            </Grid>
        </Grid>
    )
}

export default QRWorkspace
