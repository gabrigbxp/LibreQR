import { ChangeEvent, useEffect, useState } from "react"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import FormControlLabel from "@mui/material/FormControlLabel"
import Grid from "@mui/material/Grid"
import Switch from "@mui/material/Switch"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"

import { calendarPayload } from "../../../../qr/payloads"
import QRWorkspace from "@ui/components/layout/QRWorkspace"
import { useTranslation } from "@ui/hooks"
import vCalendarSelector from "@ui/store/connectors/vCalendarConnect"
import type { CommonState } from "@ui/store/slices/commonSlice"
import type { VCalendarState } from "@ui/store/slices/vCalendarSlice"

interface VCalendarProps extends Partial<VCalendarState> {
    actions?: {
        setCommon: (state: Partial<CommonState>) => void
        setVCalendar: (state: Partial<VCalendarState>) => void
    }
}

const VCalendar = ({ title, description, location, startDate, endDate, allDay, organizer, url, actions }: VCalendarProps) => {
    const { t } = useTranslation()

    const [event] = useState(() => ({ uid: crypto.getRandomValues(new Uint32Array(4)).join("-") + "@libreqr", created: new Date() }))
    const text = calendarPayload({ title, description, location, startDate, endDate, allDay, organizer, url }, event.uid, event.created)
    const invalidEnd = !!(startDate && endDate && (allDay ? endDate < startDate : endDate <= startDate))

    useEffect(() => {
        actions?.setCommon({ text, canShow: !!text })
    }, [text, actions])

    const handleChange = (field: keyof VCalendarState) => (event: ChangeEvent<HTMLInputElement>) => {
        actions?.setVCalendar({ [field]: event.target.value })
    }

    const handleAllDayChange = (event: ChangeEvent<HTMLInputElement>) => {
        actions?.setVCalendar({ allDay: event.target.checked })
    }

    return (
        <QRWorkspace>
            <Grid size={12}>
                <Typography variant="h6" gutterBottom>
                    {t("qrTypes.vcalendar.title")}
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ marginBottom: 2 }}>
                    {t("qrTypes.vcalendar.description")}
                </Typography>
                <Divider sx={{ mb: 2 }} />
            </Grid>
            <Box sx={{ gap: 2, display: "flex", flexWrap: "wrap" }}>
                <Grid size={12}>
                    <Typography variant="subtitle1" gutterBottom>
                        {t("qrTypes.vcalendar.eventInfo")}
                    </Typography>
                    <TextField label={t("qrTypes.vcalendar.eventTitle")} variant="outlined" size="small" value={title || ""} onChange={handleChange("title")} fullWidth required />
                </Grid>
                <Grid size={12}>
                    <TextField
                        label={t("qrTypes.vcalendar.eventDescription")}
                        variant="outlined"
                        size="small"
                        multiline
                        rows={3}
                        value={description || ""}
                        onChange={handleChange("description")}
                        fullWidth
                    />
                </Grid>
                <Grid size={12}>
                    <TextField label={t("qrTypes.vcalendar.location")} variant="outlined" size="small" value={location || ""} onChange={handleChange("location")} fullWidth />
                </Grid>
                <Grid size={12}>
                    <Typography variant="subtitle1">{t("qrTypes.vcalendar.dateTime")}</Typography>
                    <FormControlLabel control={<Switch checked={allDay || false} onChange={handleAllDayChange} />} label={t("qrTypes.vcalendar.allDay")} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        label={t("qrTypes.vcalendar.startDateTime")}
                        variant="outlined"
                        size="small"
                        type={allDay ? "date" : "datetime-local"}
                        value={startDate || ""}
                        onChange={handleChange("startDate")}
                        slotProps={{
                            inputLabel: {
                                shrink: true,
                            },
                        }}
                        fullWidth
                        required
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                        label={t("qrTypes.vcalendar.endDateTime")}
                        variant="outlined"
                        size="small"
                        type={allDay ? "date" : "datetime-local"}
                        value={endDate || ""}
                        error={invalidEnd}
                        helperText={invalidEnd ? t("qrTypes.vcalendar.invalidEnd") : allDay ? t("qrTypes.vcalendar.inclusiveEnd") : ""}
                        onChange={handleChange("endDate")}
                        slotProps={{
                            inputLabel: {
                                shrink: true,
                            },
                        }}
                        fullWidth
                    />
                </Grid>
                <Grid size={12} sx={{ gap: 2, display: "flex", flexWrap: "wrap", alignItems: "flex-end" }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="subtitle1" gutterBottom>
                            {t("qrTypes.vcalendar.additionalInfo")}
                        </Typography>
                        <TextField
                            label={t("qrTypes.vcalendar.organizer")}
                            variant="outlined"
                            size="small"
                            type="email"
                            value={organizer || ""}
                            onChange={handleChange("organizer")}
                            placeholder={t("general.emailPlaceholder")}
                            fullWidth
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            label={t("qrTypes.vcalendar.eventUrl")}
                            variant="outlined"
                            size="small"
                            type="url"
                            value={url || ""}
                            onChange={handleChange("url")}
                            placeholder={t("general.websitePlaceholder")}
                            fullWidth
                        />
                    </Grid>
                </Grid>
            </Box>
            <Grid size={12}>
                <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="textSecondary">
                        {t("qrTypes.vcalendar.requiredFields")}
                    </Typography>
                </Box>
                <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="textSecondary">
                        {t("qrTypes.vcalendar.compatibility")}
                    </Typography>
                </Box>
            </Grid>
        </QRWorkspace>
    )
}

export default vCalendarSelector(VCalendar)
