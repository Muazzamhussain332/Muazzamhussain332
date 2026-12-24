import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { render } from './render.mjs'
const config=JSON.parse(readFileSync('profile.json','utf8'))
if (config.username.toLowerCase() !== process.env.GITHUB_REPOSITORY_OWNER.toLowerCase()) throw Error('Wrong profile owner')
const data=JSON.parse(readFileSync(0,'utf8'))
if (!Array.isArray(data.days) || data.days.length < 365 || data.days.length > 371 ||
    Math.abs(Date.now()-Date.parse(data.days.at(-1).date)) > 3*86400000 ||
    ![data.repos,data.stars,data.forks].every(n=>Number.isSafeInteger(n)&&n>=0))
  throw Error('Incomplete or stale GitHub data')
const {hero,city,fish}=render(config,data)
mkdirSync('assets',{recursive:true})
mkdirSync('profile',{recursive:true})
writeFileSync('assets/hero.svg',hero)
writeFileSync('profile/city-3d.svg',city)
writeFileSync('profile/fish.svg',fish)
