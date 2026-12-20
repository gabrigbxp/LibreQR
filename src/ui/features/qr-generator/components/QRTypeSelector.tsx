import { lazy, Suspense, useState, useEffect, useCallback } from "react"
import Box from "@mui/material/Box"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import CircularProgress from "@mui/material/CircularProgress"
import Typography from "@mui/material/Typography"
import ContactsIcon from "@mui/icons-material/Contacts"
import EventIcon from "@mui/icons-material/Event"
import LinkIcon from "@mui/icons-material/Link"
import LocationOnIcon from "@mui/icons-material/LocationOn"
import WifiIcon from "@mui/icons-material/Wifi"
import WhatsAppIcon from "@mui/icons-material/WhatsApp"
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail"
import SmsIcon from "@mui/icons-material/Sms"
import PhoneIcon from "@mui/icons-material/Phone"
import ShareIcon from "@mui/icons-material/Share"
import Grid from "@mui/material/Grid"

import { useDispatch, useTranslation } from "@ui/hooks"
import { setCommon } from "@ui/store/slices/commonSlice"

const UrlOrText = lazy(() => import("@ui/features/qr-types/components/UrlOrText"))
const WiFi = lazy(() => import("@ui/features/qr-types/components/WiFi"))
const Geo = lazy(() => import("@ui/features/qr-types/components/Geo"))
const VCard = lazy(() => import("@ui/features/qr-types/components/VCard"))
const VCalendar = lazy(() => import("@ui/features/qr-types/components/VCalendar"))
const Contact = lazy(() => import("@ui/features/qr-types/components/Contact"))

const views = [
    { key: "urlOrText", icon: LinkIcon, form: <UrlOrText /> },
    { key: "wifi", icon: WifiIcon, form: <WiFi /> },
    { key: "geo", icon: LocationOnIcon, form: <Geo /> },
    { key: "vcard", icon: ContactsIcon, form: <VCard /> },
    { key: "vcalendar", icon: EventIcon, form: <VCalendar /> },
    { key: "whatsapp", icon: WhatsAppIcon, form: <Contact type="whatsapp" /> },
    { key: "email", icon: AlternateEmailIcon, form: <Contact type="email" /> },
    { key: "phone", icon: PhoneIcon, form: <Contact type="phone" /> },
    { key: "sms", icon: SmsIcon, form: <Contact type="sms" /> },
    { key: "social", icon: ShareIcon, form: <Contact type="social" /> },
] as const

const currentView = () => {
    const type = new URLSearchParams(window.location.search).get("type")
    return views.find((view) => view.key === type) ?? views[0]
}

const QRTypeSelector = () => {
    const { t } = useTranslation()
    const dispatch = useDispatch()
    const [selectedView, setSelectedView] = useState(currentView)
    const selectView = useCallback(() => {
        const next = currentView()
        if (next === selectedView) return
        dispatch(setCommon({ text: "", canShow: false }))
        setSelectedView(next)
    }, [dispatch, selectedView])

    useEffect(() => {
        window.addEventListener("popstate", selectView)
        return () => window.removeEventListener("popstate", selectView)
    }, [selectView])

    return (
        <Grid container spacing={3}>
            <Grid size={12}>
                <Typography variant="h6" gutterBottom>
                    {t("general.whatDoYouNeed")}
                </Typography>
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "repeat(2,minmax(0,1fr))", sm: "repeat(5,minmax(0,1fr))" },
                        gap: { xs: 1, md: 2 },
                        py: 1,
                    }}
                >
                    {views.map((view) => {
                        const { key, icon: IconComponent } = view
                        const isSelected = selectedView === view
                        const href = key === "urlOrText" ? window.location.pathname : `?type=${key}`

                        return (
                            <Card
                                key={key}
                                component="a"
                                href={href}
                                aria-current={isSelected ? "page" : undefined}
                                sx={{
                                    cursor: "pointer",
                                    transition: "all 0.2s ease-in-out",
                                    transform: isSelected ? "translateY(-2px)" : "none",
                                    boxShadow: isSelected ? (theme) => `0 0 3px 5px ${theme.palette.primary.main}40` : 1,
                                    border: isSelected ? (theme) => `2px solid ${theme.palette.primary.main}` : "2px solid transparent",
                                    textDecoration: "none",
                                    color: "inherit",
                                    display: "block",
                                    "&:hover": {
                                        border: (theme) => `2px solid ${theme.palette.primary.main}`,
                                        transform: isSelected ? undefined : "translateY(-1px)",
                                        boxShadow: isSelected ? undefined : 3,
                                        textDecoration: "none",
                                    },
                                    "&:focus": {
                                        outline: (theme) => `2px solid ${theme.palette.primary.main}`,
                                        outlineOffset: "2px",
                                    },
                                    minWidth: 0,
                                }}
                                onClick={(e) => {
                                    e.preventDefault()
                                    if (isSelected) return
                                    window.history.pushState(null, "", href)
                                    selectView()
                                }}
                            >
                                <CardContent
                                    sx={{
                                        textAlign: "center",
                                        p: { xs: 1, sm: 1.5 },
                                        display: "flex",
                                        flexDirection: { xs: "row", sm: "column" },
                                        alignItems: "center",
                                        justifyContent: "center",
                                        minHeight: { xs: 52, sm: 95, md: 115 },
                                        "&:last-child": { pb: { xs: 1, sm: 1.5 } },
                                    }}
                                >
                                    <IconComponent
                                        sx={{
                                            fontSize: { xs: 24, sm: 28, md: 32 },
                                            color: isSelected ? "primary.main" : "text.secondary",
                                            mr: { xs: 1, sm: 0 },
                                            mb: { xs: 0, sm: 0.5 },
                                            transition: "color 0.2s ease-in-out",
                                        }}
                                    />
                                    <Typography
                                        variant="subtitle2"
                                        color={isSelected ? "primary.main" : "text.primary"}
                                        sx={{
                                            fontWeight: isSelected ? 600 : 500,
                                            fontSize: { xs: "0.75rem", sm: "0.875rem", md: "1rem" },
                                            lineHeight: 1.1,
                                            textAlign: "center",
                                            mb: { xs: 0, sm: 0.5 },
                                        }}
                                    >
                                        {t(`qrTypes.selector.${key}.label`)}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                            fontSize: { xs: "0.65rem", sm: "0.7rem", md: "0.75rem" },
                                            lineHeight: 1.1,
                                            textAlign: "center",
                                            display: { xs: "none", md: "block" },
                                        }}
                                    >
                                        {t(`qrTypes.selector.${key}.description`)}
                                    </Typography>
                                </CardContent>
                            </Card>
                        )
                    })}
                </Box>
            </Grid>
            <Grid size={12}>
                <Suspense key={selectedView.key} fallback={<CircularProgress />}>
                    {selectedView.form}
                </Suspense>
            </Grid>
        </Grid>
    )
}

export default QRTypeSelector
