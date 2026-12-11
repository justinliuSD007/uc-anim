async function access(ticket, url) {
    const timestamp = Date.now();
    const noncestr = createNonceStr();
    const sign = 'jsapi_ticket=' + ticket + '&noncestr=' + noncestr + '&timestamp=' + timestamp + '&url=' + url;
    // sha1算法加密
    const signature = sha1(sign);

    // 调用config
    window.h5sdk.config({
        // 必填，应用ID
        appId: '',
        timestamp, // 必填，生成签名的时间戳
        nonceStr: noncestr, // 必填，生成签名的随机串
        signature, // 必填，签名
        jsApiList: [
            'biz.user.getUserInfo',
            'device.health.getStepCount',
            'biz.user.openDetail',
            'biz.contact.open',
            'device.base.getSystemInfo',
            'biz.util.getClipboardInfo',
            'biz.util.openDocument',
            'biz.util.downloadFile',
            'device.geolocation.get',
            'device.geolocation.start',
            'device.geolocation.stop',
            'biz.user.getUserInfoEx',
            'device.connection.getNetworkType',
        ], // 必填，需要使用的jsapi列表。，tt系列的api不需要
        onSuccess: res => {
            console.log(`config: success ${JSON.stringify(res)}`);
            // document.getElementById("access").innerHTML("config:success ",JSON.stringify(res))
        },
        onFail: res => {
            console.log(`config: fail ${JSON.stringify(res)}`);
            // document.getElementById("access").innerHTML("config:fail ",JSON.stringify(res))
        },
    });
}

// 生成随机字符串
function createNonceStr() {
    const chars = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
    let nums = '';
    for (let i = 0; i < 16; i++) { // 这里是几位就要在这里不改变
        const id = parseInt(Math.random() * 61);
        nums += chars[id];
    }
    return nums;
}
// 字符串加密成 hex 字符串
function sha1(s) {
    const data = new Uint8Array(encodeUTF8(s));
    var i, j, t;
    var l = ((data.length + 8) >>> 6 << 4) + 16,
        s = new Uint8Array(l << 2);
    s.set(new Uint8Array(data.buffer)), s = new Uint32Array(s.buffer);
    for (t = new DataView(s.buffer), i = 0; i < l; i++) {
        s[i] = t.getUint32(i << 2);
    }
    s[data.length >> 2] |= 0x80 << (24 - (data.length & 3) * 8);
    s[l - 1] = data.length << 3;
    var w = [],
        f = [
            function () {
                return m[1] & m[2] | ~m[1] & m[3];
            },
            function () {
                return m[1] ^ m[2] ^ m[3];
            },
            function () {
                return m[1] & m[2] | m[1] & m[3] | m[2] & m[3];
            },
            function () {
                return m[1] ^ m[2] ^ m[3];
            },
        ],
        rol = function (n, c) {
            return n << c | n >>> (32 - c);
        },
        k = [1518500249, 1859775393, -1894007588, -899497514],
        m = [1732584193, -271733879, null, null, -1009589776];
    m[2] = ~m[0], m[3] = ~m[1];
    for (i = 0; i < s.length; i += 16) {
        const o = m.slice(0);
        for (j = 0; j < 80; j++) {
            w[j] = j < 16 ? s[i + j] : rol(w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16], 1),
                t = rol(m[0], 5) + f[j / 20 | 0]() + m[4] + w[j] + k[j / 20 | 0] | 0,
                m[1] = rol(m[1], 30), m.pop(), m.unshift(t);
        }
        for (j = 0; j < 5; j++) {
            m[j] = m[j] + o[j] | 0;
        }
    };
    t = new DataView(new Uint32Array(m).buffer);
    for (var i = 0; i < 5; i++) {
        m[i] = t.getUint32(i << 2);
    }

    const hex = Array.prototype.map.call(new Uint8Array(new Uint32Array(m).buffer), e => {
        return (e < 16 ? '0' : '') + e.toString(16);
    }).join('');
    return hex;
}

function encodeUTF8(s) {
    let i, r = [],
        c, x;
    for (i = 0; i < s.length; i++) {
        if ((c = s.charCodeAt(i)) < 0x80) {
            r.push(c);
        } else if (c < 0x800) {
            r.push(0xC0 + (c >> 6 & 0x1F), 0x80 + (c & 0x3F));
        } else {
            if ((x = c ^ 0xD800) >> 10 == 0) // 对四字节UTF-16转换为Unicode
            {
                c = (x << 10) + (s.charCodeAt(++i) ^ 0xDC00) + 0x10000,
                    r.push(0xF0 + (c >> 18 & 0x7), 0x80 + (c >> 12 & 0x3F));
            } else {
                r.push(0xE0 + (c >> 12 & 0xF));
            }
            r.push(0x80 + (c >> 6 & 0x3F), 0x80 + (c & 0x3F));
        }
    };
    return r;
}