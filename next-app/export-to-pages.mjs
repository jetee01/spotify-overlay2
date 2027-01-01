import {rmSync,cpSync} from 'node:fs'
rmSync('../pages',{recursive:true,force:true})
cpSync('out','../pages',{recursive:true})
