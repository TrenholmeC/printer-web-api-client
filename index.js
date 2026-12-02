const {execSync, spawn} = require('node:child_process');
const {parse_args} = require('./arg_parser');
const CONFIG = require("./config.json");
const SCRIPTS = require("./scripts.json");
let print_jobs = [];
let printing = false;

const datef = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
}).format;

async function post(path, data) {
    return await fetch(CONFIG.api+path, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${CONFIG.key}`
        },
        body: JSON.stringify(data)
    });
}

async function image_post(path, data) {
    await fetch(CONFIG.api+path, {
        method: 'POST',
        headers: {
            'Content-Type': 'image/png',
            'Content-Length': data.length,
            'Authorization': `Bearer ${CONFIG.key}`
        },
        body: data
    });
}

setInterval(async () => {
    let res = await post("printer/poll", {});

    if(res.status == 200) {
        let new_jobs = await res.json();
        for(const job of new_jobs) {
            if(Object.hasOwn(SCRIPTS, job.script)) {
                let ps_args = `/m_author (<From: ${job.user} @ ${datef(new Date(job.time))}>) def\n`;
                ps_args += parse_args(job.args);
                let preview = execSync(`{ printf "%%!PS\n${ps_args}"; cat ./postscript/${job.script}.ps; } | gs -dSAFER -dBATCH -dNOPAUSE -q -sDEVICE=png16m -r150 -dFirstPage=1 -dLastPage=1 -sOutputFile=- -`, { maxBuffer: 1024 * 1024 * 20  })
                await image_post(`printer/preview/${job.id}`, preview);
                await post(`printer/update/${job.id}`, {status: "PIQ"});
                job.status = "PIQ";
                print_jobs.push(job);
            } else {
                await post(`printer/update/${job.id}`, {status: "RUS"});
            }
        }
    }

    let job = print_jobs[0];

    if(printing) {
        let status = execSync(`ipptool -c ${CONFIG.ipp} ./job-info.test | awk -F, '$2 == "${job.id}" {print $3}'`, {encoding: "utf-8"});
        if(status.includes("completed")) {
            print_jobs.shift();
            printing = false;
            if(CONFIG.rpi) {
                const pngBuffer = execSync('rpicam-still -n -e png -o -', {
                    maxBuffer: 1024 * 1024 * 20 // Increase buffer limit to 20MB for high-res photos
                });
                await image_post(`printer/print/${job.id}`, pngBuffer);
            }
            await post(`printer/update/${job.id}`, {status: "CSP"});
        }
    } else if(print_jobs.length > 0) {
        let ps_args = `/m_author (<From: ${job.user} @ ${datef(new Date(job.time))}>) def\n`;
        ps_args += parse_args(job.args);
        console.log(ps_args);
        execSync(`{ printf "%%!PS\n${ps_args}"; cat ./postscript/${job.script}.ps; } | lp -d ${CONFIG.dev} -t "${job.id}"`);
        printing = true;
    }

}, 10_000);