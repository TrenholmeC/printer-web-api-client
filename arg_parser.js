function parse_args(args) {
    let pargs = "";
    for(const [key, val] of Object.entries(args)) {
        let pval = parse_val(val);
        if(pval === null) {
            continue;
        } else {
            pargs += `/a_${key} ${pval} def\n`
        }
    }
    return pargs;
}

function parse_val(val) {
    if(typeof val == "string") return `<${Buffer.from(`${val}`, 'utf8').toString('hex')}>`;
    else if(typeof val == "number") return `${val}`;
    else if(Array.isArray(val)) return `[${val.map(x => parse_val(x)).join(' ')}]`;
    else return null;
}

module.exports = {parse_args}