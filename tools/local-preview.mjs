import { existsSync } from 'node:fs'
import { preview } from 'vite'
const args = process.argv.slice(2)
const port = args.includes('--port') ? Number(args[args.indexOf('--port')+1]) : 4175
const app = await preview({
 build:{outDir:'dist'},
 preview:{host:'127.0.0.1',port,strictPort:true,cors:false}
})
app.printUrls()

