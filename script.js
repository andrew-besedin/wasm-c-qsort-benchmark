await instantiatePromise;
const numbersJson = await fetch('numbers.json').then(res => res.text());

const quicksortInt = Module.cwrap('quicksortInt',
                       null,
                       ['number', 'number', 'number']);

async function getAverageTime(repeatTimes) {
    console.log('Started calculating');
    const measures = [];
    for (let i = -1; i < repeatTimes; i++) {
        const numbersArr = JSON.parse(numbersJson);
        const numbers = new Int32Array(numbersArr);


        var pointer = Module._malloc(numbers.length * 4);
        var offset = pointer / 4;
        HEAP32.set(numbers, offset);

        const start = performance.now();
        quicksortInt(pointer, 0, numbers.length - 1);
        const end = performance.now();

        numbers.set(HEAP32.subarray(offset, offset + numbers.length));
        Module._free(pointer);

        // i = -1 for warmup
        if (i !== -1) {
            measures.push(end - start);
        }
        await new Promise(res => setTimeout(res, 0));
        // garbageCollect();
    }

    measures.sort((a, b) => a - b);

    return measures.at(Math.floor(measures.length / 2));
}

try {
    document.getElementById('result').innerText = (`Speed: ${await getAverageTime(10)} ms`);
} catch (err) {
    document.getElementById('result').innerText = (`Error. Go to console to get err msg.`);
    throw err;
}