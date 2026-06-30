let tree = [
    { name: 'A' },
    {
        name: 'B', children: [
            { name: 'A' },
            { name: 'D', children: [] },
        ]
    },
    { name: 'C' }
]

let res = []

// 修复travel函数
function travel(item) {
    if (item.name === "A") {
        return 1
    }

    if (item.children && item.children.length > 0) {
        // 使用for循环而不是forEach，可以提前返回
        for (let i = 0; i < item.children.length; i++) {
            if (travel(item.children[i]) === 1) {
                return 1
            }
        }
    }

    return 0
}

// 使用for循环而不是forEach
for (let i = 0; i < tree.length; i++) {
    let flag = travel(tree[i])
    if (flag === 1) {
        res.push(tree[i])
    }
}

console.log(res)

// console.log('start')
// setTimeout(() => {
//     console.log('a')

//     Promise.resolve().then(() => {
//         console.log('c')
//     })
// })
// Promise.resolve().then(() => {
//     console.log('b')

//     setTimeout(() => {
//         console.log('d')
//     })
// })
// console.log('end')

// start
// end
// b
// a
// c
// d