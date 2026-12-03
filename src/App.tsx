import { AppBar, Box, Button, Chip, Container, CssBaseline, Paper, Stack, ThemeProvider, Typography, createTheme } from '@mui/material'
import LibraryMusicOutlinedIcon from '@mui/icons-material/LibraryMusicOutlined'
import SearchIcon from '@mui/icons-material/Search'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'

const theme = createTheme({ palette: { primary: { main: '#405b48' }, background: { default: '#f8f7f2', paper: '#fffefa' }, text: { primary: '#1e2922', secondary: '#5b675f' } }, typography: { fontFamily: 'system-ui, sans-serif', h2: { fontWeight: 700, letterSpacing: '-.045em' } }, shape: { borderRadius: 12 } })

function PublicHome() {
  return <>
    <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
      <Container maxWidth="lg"><Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", py: 2.5 }}>
        <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}><LibraryMusicOutlinedIcon color="primary" /><Typography sx={{ fontWeight: 750 }}>Tamil Chord Atlas</Typography></Stack>
        <Button href="/admin" color="inherit" size="small">Admin</Button>
      </Stack></Container>
    </AppBar>
    <Container maxWidth="lg" component="main">
      <Box sx={{ py: { xs: 9, md: 14 }, maxWidth: 760 }}>
        <Chip label="A HOME FOR TAMIL MUSIC" size="small" sx={{ bgcolor: '#e7eee7', color: 'primary.dark', fontWeight: 700, letterSpacing: '.08em', mb: 3 }} />
        <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '2.8rem', sm: '4.3rem' }, lineHeight: 1.09 }}>Find your next{' '}<br /><Box component="span" sx={{ color: 'primary.main' }}>song to play.</Box></Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 550, mt: 3, lineHeight: 1.6, fontWeight: 400 }}>A thoughtfully curated collection of Tamil song chords, made for musicians everywhere.</Typography>
      </Box>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 }, mb: 10, borderColor: '#dce3da' }}><Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: "center" } }} spacing={2.5}>
        <Box sx={{ p: 1.5, bgcolor: '#edf2eb', borderRadius: 2, display: 'flex' }}><SearchIcon color="primary" /></Box>
        <Box><Typography variant="h6" sx={{ fontWeight: 700 }}>The collection is taking shape</Typography><Typography color="text.secondary">Search and published chord sheets are coming in a future update.</Typography></Box>
      </Stack></Paper>
      <Typography component="footer" color="text.secondary" variant="body2" sx={{ pb: 4 }}>Tamil Chord Atlas · Built for the music community</Typography>
    </Container>
  </>
}
function AdminUnavailable() {
  return <Container component="main" maxWidth="sm" sx={{ py: 10 }}><ShieldOutlinedIcon color="primary" fontSize="large" /><Typography component="h1" variant="h4" sx={{ mt: 2 }}>Admin access</Typography><Typography color="text.secondary" sx={{ mt: 2 }}>Administrator sign-in and management tools are not available yet. No administrative operations can be performed.</Typography><Button href="/" sx={{ mt: 3 }}>Return to the public site</Button></Container>
}
export default function App() {
  return <ThemeProvider theme={theme}><CssBaseline />{window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/') ? <AdminUnavailable /> : <PublicHome />}</ThemeProvider>
}
