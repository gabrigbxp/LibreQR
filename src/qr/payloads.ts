import type { VCardState } from "@ui/store/slices/vCardSlice"
import type { VCalendarState } from "@ui/store/slices/vCalendarSlice"
import type { WiFiState } from "@ui/store/slices/wiFiSlice"
import type { GeoState } from "@ui/store/slices/geoSlice"

const escapeWifi = (value: string) => value.replace(/([\\;,:"])/g, "\\$1")

export const wifiPayload = ({ ssid, encryptation, password, hidden }: Partial<WiFiState>) => {
    if (!ssid || !encryptation || (encryptation !== "nopass" && !password)) return ""
    const fields = [`T:${encryptation}`, `S:${escapeWifi(ssid)}`]
    if (encryptation !== "nopass" && password) fields.push(`P:${escapeWifi(password)}`)
    if (hidden) fields.push("H:true")
    return `WIFI:${fields.join(";")};;`
}

export const geoPayload = ({ latitude, longitude, altitude, label, format }: GeoState) => {
    if (latitude == null || longitude == null || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return ""
    const coordinates = `${latitude},${longitude}`
    if (format === "maps") return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`
    if (format === "label") {
        if (!label?.trim()) return ""
        const place = encodeURIComponent(label.trim()).replace(/\(/g, "%28").replace(/\)/g, "%29")
        return `geo:0,0?q=${coordinates}(${place})`
    }
    return `geo:${coordinates}${Number.isFinite(altitude) ? "," + altitude : ""}`
}

export const suggestHttps = (input: string) => {
    const value = input.trim()
    if (!/^(?:[\p{L}\d-]+\.)+[\p{L}]{2,}(?::\d+)?(?:[/?#]\S*)?$/u.test(value)) return ""
    const url = "https://" + value
    return URL.canParse(url) ? url : ""
}

export const networks = {
    Instagram: "https://www.instagram.com/",
    Facebook: "https://www.facebook.com/",
    LinkedIn: "https://www.linkedin.com/in/",
    TikTok: "https://www.tiktok.com/@",
    YouTube: "https://www.youtube.com/@",
    X: "https://x.com/",
    GitHub: "https://github.com/",
    Telegram: "https://t.me/",
}

export interface SocialProfile {
    network: keyof typeof networks
    username: string
}

export const profileUrl = ({ network, username }: SocialProfile) => {
    const handle = username.trim().replace(/^@/, "")
    if (!/^[\p{L}\p{M}\d_.-]+$/u.test(handle) || /^\.+$/.test(handle)) return ""
    return networks[network] + encodeURIComponent(handle)
}

export const phonePayload = (type: "whatsapp" | "phone" | "sms", phone: string, message = "") => {
    const number = phone.replace(/[\s().-]/g, "")
    const body = encodeURIComponent(message)
    if (type === "whatsapp") {
        const digits = number.replace(/^(\+|00)/, "")
        if (!/^[1-9]\d{6,14}$/.test(digits)) return ""
        return `https://wa.me/${digits}${body ? "?text=" + body : ""}`
    }
    if (!/^\+?\d{3,15}$/.test(number)) return ""
    if (type === "phone") return "tel:" + number
    return `sms:${number}${body ? "?body=" + body : ""}`
}

export const emailPayload = (address: string, subject = "", message = "") => {
    const email = address.trim()
    if (!/^[^\s@?&#,;:]+@[^\s@?&#,;:]+\.[^\s@?&#,;:]+$/u.test(email) || /[\r\n]/.test(subject)) return ""
    const query = []
    if (subject) query.push("subject=" + encodeURIComponent(subject))
    if (message) query.push("body=" + encodeURIComponent(message.replace(/\r?\n/g, "\r\n")))
    const [user, domain] = email.split("@")
    return `mailto:${encodeURIComponent(user)}@${encodeURIComponent(domain)}${query.length ? "?" + query.join("&") : ""}`
}

const escapeText = (value = "") => value.replace(/([\\;,])/g, "\\$1").replace(/\r\n?|\n/g, "\\n")

// Fold long content lines at UTF-8 character boundaries.
const foldLine = (line: string) => {
    const encoder = new TextEncoder()
    let length = 0
    let result = ""
    for (const char of line) {
        const bytes = encoder.encode(char).length
        if (length + bytes > 75) {
            result += "\r\n "
            length = 1
        }
        result += char
        length += bytes
    }
    return result
}

const serialize = (lines: string[]) => lines.map(foldLine).join("\r\n") + "\r\n"

export const vCardPayload = ({ firstName, lastName, organization, title, phone, email, website, address, note, contacts = [] }: Partial<VCardState>) => {
    const phones = [phone, ...contacts.filter((c) => c.type === "phone").map((c) => c.value)].filter((value): value is string => !!value?.trim())
    const emails = [email, ...contacts.filter((c) => c.type === "email").map((c) => c.value)].filter((value): value is string => !!value?.trim())
    const name = [firstName, lastName].filter(Boolean).join(" ").trim() || organization?.trim() || phones[0] || emails[0]
    if (!name) return ""
    const lines = ["BEGIN:VCARD", "VERSION:3.0", "FN:" + escapeText(name), `N:${escapeText(lastName)};${escapeText(firstName)};;;`]
    if (organization) lines.push("ORG:" + escapeText(organization))
    if (title) lines.push("TITLE:" + escapeText(title))
    for (const value of phones) lines.push("TEL:" + escapeText(value.trim()))
    for (const value of emails) lines.push("EMAIL:" + escapeText(value.trim()))
    if (website) lines.push("URL:" + (suggestHttps(website) || website.trim()).replace(/[\r\n]/g, ""))
    for (const contact of contacts) {
        if (contact.type !== "social" || !contact.value) continue
        const profile = profileUrl({ network: contact.network, username: contact.value })
        if (!profile) return ""
        lines.push("URL:" + profile)
    }
    if (address && Object.values(address).some(Boolean)) {
        lines.push("ADR:;;" + [address.street, address.city, address.state, address.zipCode, address.country].map((value) => escapeText(value)).join(";"))
    }
    if (note) lines.push("NOTE:" + escapeText(note))
    return serialize([...lines, "END:VCARD"])
}

const timestamp = (date: Date) =>
    date
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "")

export const calendarPayload = ({ title, description, location, startDate, endDate, allDay, organizer, url }: Partial<VCalendarState>, uid: string, created: Date) => {
    if (!title?.trim() || !startDate) return ""
    const start = new Date(startDate)
    const end = endDate ? new Date(endDate) : undefined
    if (isNaN(start.getTime()) || (end && (isNaN(end.getTime()) || (allDay ? end < start : end <= start)))) return ""
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LibreQR//QR Calendar Event//EN", "BEGIN:VEVENT", "UID:" + uid, "DTSTAMP:" + timestamp(created)]
    if (allDay) {
        lines.push("DTSTART;VALUE=DATE:" + startDate.replace(/-/g, ""))
        if (end) {
            // The form includes the final day. iCalendar uses an exclusive end.
            end.setUTCDate(end.getUTCDate() + 1)
            lines.push("DTEND;VALUE=DATE:" + timestamp(end).slice(0, 8))
        }
    } else {
        lines.push("DTSTART:" + timestamp(start))
        if (end) lines.push("DTEND:" + timestamp(end))
    }
    lines.push("SUMMARY:" + escapeText(title))
    if (description) lines.push("DESCRIPTION:" + escapeText(description))
    if (location) lines.push("LOCATION:" + escapeText(location))
    if (organizer) lines.push("ORGANIZER:mailto:" + organizer.trim().replace(/[\r\n]/g, ""))
    if (url) lines.push("URL:" + (suggestHttps(url) || url.trim()).replace(/[\r\n]/g, ""))
    return serialize([...lines, "END:VEVENT", "END:VCALENDAR"])
}
