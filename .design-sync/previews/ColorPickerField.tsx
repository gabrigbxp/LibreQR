import { Box, ColorPickerField } from "libreqr"

export const ModuleColor = () => <ColorPickerField label="Module color" value="#000000" onChange={(color) => console.log(color)} helperText="Color of the dark QR modules." />

export const BrandColor = () => (
    <ColorPickerField label="Module color" value="#4F46E5" onChange={(color) => console.log(color)} helperText="Keep enough contrast with the background so phones can scan it." />
)

export const ModuleAndBackground = () => (
    <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
        <ColorPickerField label="Module color" value="#0B0F19" onChange={(color) => console.log(color)} helperText="" />
        <ColorPickerField label="Background color" value="#F7F7FB" onChange={(color) => console.log(color)} helperText="" />
    </Box>
)
