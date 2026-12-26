import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://gpdpsdjlayctpblzrwhb.supabase.co/rest/v1/'
const supabaseKey = 'sb_publishable_oF6h1ZoqxTbpOqrq8beSWg_O-qCNSpL'

export const supabase = createClient(supabaseUrl, supabaseKey)
