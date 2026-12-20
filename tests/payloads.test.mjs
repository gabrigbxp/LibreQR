import QRCode from "qrcode"
import { verifyPixels } from "../src/qr/qr-web.ts"
import { test } from "node:test"
import assert from "node:assert/strict"
import { calendarPayload, emailPayload, geoPayload, phonePayload, profileUrl, suggestHttps, vCardPayload, wifiPayload } from "../src/qr/payloads.ts"
import wiFiReducer, { setWiFi } from "../src/ui/store/slices/wiFiSlice.ts"
import commonReducer, { setCommon, resetAdvancedSettings } from "../src/ui/store/slices/commonSlice.ts"

test("switching to an open network clears the password and never serializes it", () => {
    const secure = wiFiReducer(undefined, setWiFi({ ssid: "Guest", password: "test-only" }))
    const open = wiFiReducer(secure, setWiFi({ encryptation: "nopass" }))
    assert.equal(open.password, "")
    assert.equal(wifiPayload({ ...open, password: secure.password }), "WIFI:T:nopass;S:Guest;;")
    assert.equal(wifiPayload({ ...open, encryptation: "WPA" }), "")
})

test("WiFi escapes delimiters in both fields and keeps the hidden flag", () => {
    const value = 'a;b:c,d"e\\f'
    const escaped = String.raw`a\;b\:c\,d\"e\\f`
    assert.equal(wifiPayload({ ssid: value, password: value, hidden: true, encryptation: "WPA" }), `WIFI:T:WPA;S:${escaped};P:${escaped};H:true;;`)
})

const event = (fields) => calendarPayload({ title: "Demo", ...fields }, "test-id", new Date("2026-12-01T12:00:00Z"))

test("all-day dates keep the selected start and include the last day across year and leap day boundaries", () => {
    const oneDay = event({ allDay: true, startDate: "2026-12-31", endDate: "2026-12-31" })
    assert.match(oneDay, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/)
    assert.match(event({ allDay: true, startDate: "2028-02-27", endDate: "2028-02-28" }), /DTEND;VALUE=DATE:20280229/)
    assert.doesNotMatch(event({ allDay: true, startDate: "2028-02-29" }), /DTEND/)
    assert.equal(event({ allDay: true, startDate: "2026-11-11", endDate: "2026-11-10" }), "")
})

test("timed events use UTC and require an end after the start if provided", () => {
    const startDate = "2026-06-10T21:15:00-03:00"
    assert.match(event({ startDate }), /DTSTART:20260611T001500Z/)
    assert.equal(event({ startDate, endDate: startDate }), "")
})

test("map formats preserve zero coordinates, labels and encoded map links", () => {
    const coords = { latitude: 0, longitude: -57.2, altitude: 0 }
    assert.equal(geoPayload(coords), "geo:0,-57.2,0")
    assert.equal(geoPayload({ ...coords, format: "label", label: "Café (1)" }), "geo:0,0?q=0,-57.2(Caf%C3%A9%20%281%29)")
    assert.equal(geoPayload({ ...coords, format: "maps" }), "https://www.google.com/maps/search/?api=1&query=0%2C-57.2")
    assert.equal(geoPayload({ ...coords, latitude: 91 }), "")
    assert.equal(geoPayload({ latitude: 0 }), "")
})

test("vCard supports multiple addresses, numbers and profiles without injecting fields", () => {
    const card = vCardPayload({
        firstName: "José",
        phone: "123",
        email: "a@example.com",
        contacts: [
            { type: "phone", id: "1", value: "456" },
            { type: "email", id: "2", value: "b@example.com" },
            { type: "social", id: "3", value: "@libreqr", network: "YouTube" },
        ],
        note: "Escuela, 1;2\nTEL:999",
    })
    assert.match(card, /TEL:123\r\nTEL:456\r\nEMAIL:a@example.com\r\nEMAIL:b@example.com/)
    assert.match(card, /URL:https:\/\/www.youtube.com\/@libreqr/)
    assert.ok(card.includes(String.raw`NOTE:Escuela\, 1\;2\nTEL:999`))
    assert.ok(card.endsWith("END:VCARD\r\n"))
})

test("vCard folds UTF-8 lines without splitting characters", () => {
    const note = "🥑á".repeat(35)
    const card = vCardPayload({ email: "a@example.com", note })
    assert.ok(card.split("\r\n").every((line) => Buffer.byteLength(line) <= 75))
    assert.ok(card.replace(/\r\n /g, "").includes(note))
})

test("HTTPS suggestions only apply to bare domains", () => {
    assert.equal(suggestHttps("example.com/search?q=123"), "https://example.com/search?q=123")
    for (const value of ["https://example.com", "http://example.com", "example@test.com", "plain text", "tel:+123"]) assert.equal(suggestHttps(value), "")
})

test("phone, WhatsApp and SMS normalize numbers and escape the message", () => {
    const number = "+54 (9) 11 5555-1234"
    assert.equal(phonePayload("whatsapp", number, "¿A & B?"), "https://wa.me/5491155551234?text=%C2%BFA%20%26%20B%3F")
    assert.equal(phonePayload("phone", number), "tel:+5491155551234")
    assert.equal(phonePayload("sms", number, "#1"), "sms:+5491155551234?body=%231")
    assert.equal(phonePayload("sms", "123"), "sms:123")
    assert.equal(phonePayload("whatsapp", "abc"), "")
})

test("email encodes the recipient, subject and message separately", () => {
    assert.equal(emailPayload("a+b@test.com", "A & B", "1\n2"), "mailto:a%2Bb@test.com?subject=A%20%26%20B&body=1%0D%0A2")
    assert.equal(emailPayload("me@example.com"), "mailto:me@example.com")
    assert.equal(emailPayload("me@example.com?cc=other@example.com"), "")
    assert.equal(emailPayload("a@b.co", "hi\nBcc:foo"), "")
})

test("social handles stay within the selected service", () => {
    assert.equal(profileUrl({ network: "Instagram", username: "@example" }), "https://www.instagram.com/example")
    assert.equal(profileUrl({ network: "TikTok", username: "@example" }), "https://www.tiktok.com/@example")
    for (const username of ["", "..", "a/b", "https://example.com"]) assert.equal(profileUrl({ network: "X", username }), "")
})

test("changing QR versions never truncates the user's input", () => {
    const text = "ã".repeat(1600)
    const state = commonReducer(undefined, setCommon({ text, version: 1 }))
    assert.equal(state.text, text)
    assert.equal(commonReducer(state, resetAdvancedSettings()).text, text)
})

test("verification checks the pixels against the complete original text", async () => {
    const text = "Prueba de lectura · Córdoba"
    const { modules } = QRCode.create(text, { errorCorrectionLevel: "H" })
    const side = (modules.size + 8) * 5
    const data = new Uint8ClampedArray(side * side * 4).fill(255)
    for (let y = 20; y < side - 20; y++) {
        for (let x = 20; x < side - 20; x++) {
            if (!modules.get(Math.floor(y / 5) - 4, Math.floor(x / 5) - 4)) continue
            const start = (y * side + x) * 4
            data.fill(0, start, start + 3)
        }
    }
    const pixels = { data, width: side, height: side }
    assert.equal(await verifyPixels(pixels, text), true)
    assert.equal(await verifyPixels(pixels, text + "!"), false)
    data.fill(255)
    assert.equal(await verifyPixels(pixels, text), false)
})
