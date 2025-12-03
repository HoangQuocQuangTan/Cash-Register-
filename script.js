// === 1. KHAI BÁO BIẾN TRẠNG THÁI VÀ DỮ LIỆU ===

// Biến `price` lưu giá của sản phẩm.
let price = 1.87;
// Biến `cid` (Cash In Drawer) là một mảng 2 chiều, lưu trữ tên và số lượng tiền của từng mệnh giá có trong ngăn kéo.
let cid = [
  ["PENNY", 1.01],
  ["NICKEL", 2.05],
  ["DIME", 3.1],
  ["QUARTER", 4.25],
  ["ONE", 90],
  ["FIVE", 55],
  ["TEN", 20],
  ["TWENTY", 60],
  ["ONE HUNDRED", 100],
];

/* --- Dữ liệu để thử nghiệm (Test Data) ---
// Để sử dụng, hãy bỏ comment khối bạn muốn và comment khối mặc định ở trên.

// Test case 1 (Bước 6, 8, 9, 10)
// let price = 19.5;

// Test case 2 (Bước 7)
// let price = 3.26;

// CID cho bước 8
// let cid = [
//   ['PENNY', 0.01],
//   ['NICKEL', 0],
//   ['DIME', 0],
//   ['QUARTER', 0],
//   ['ONE', 0],
//   ['FIVE', 0],
//   ['TEN', 0],
//   ['TWENTY', 0],
//   ['ONE HUNDRED', 0]
// ];

// CID cho bước 9
// let cid = [
//   ['PENNY', 0.01],
//   ['NICKEL', 0],
//   ['DIME', 0],
//   ['QUARTER', 0],
//   ['ONE', 1],
//   ['FIVE', 0],
//   ['TEN', 0],
//   ['TWENTY', 0],
//   ['ONE HUNDRED', 0]
// ];

// CID cho bước 10
// let cid = [
//   ['PENNY', 0.5],
//   ['NICKEL', 0],
//   ['DIME', 0],
//   ['QUARTER', 0],
//   ['ONE', 0],
//   ['FIVE', 0],
//   ['TEN', 0],
//   ['TWENTY', 0],
//   ['ONE HUNDRED', 0]
// ];
*/

// === 2. LẤY CÁC PHẦN TỬ HTML (DOM ELEMENTS) VÀ KHAI BÁO HẰNG SỐ ===

const cashInput = document.getElementById("cash"); // Ô nhập liệu cho số tiền khách đưa.
const purchaseButton = document.getElementById("purchase-btn"); // Nút "Purchase".
const changeDueDiv = document.getElementById("change-due"); // Khu vực hiển thị kết quả tiền thối.
const priceScreen = document.getElementById("price-screen"); // Khu vực hiển thị giá sản phẩm.
const cidDisplay = document.getElementById("cid-display"); // Khu vực hiển thị số tiền trong ngăn kéo.

// Cập nhật nội dung ban đầu cho màn hình hiển thị giá.
// Ví dụ: "Price: $1.87"
priceScreen.textContent = `Price: $${price}`;

// Hằng số `denominations` chứa giá trị của từng mệnh giá, quy đổi ra CENTS.
// Việc sắp xếp từ lớn đến nhỏ là để phục vụ cho "thuật toán tham lam" (greedy algorithm) khi tính tiền thối.
const denominations = [
  ["ONE HUNDRED", 10000],
  ["TWENTY", 2000],
  ["TEN", 1000],
  ["FIVE", 500],
  ["ONE", 100],
  ["QUARTER", 25],
  ["DIME", 10],
  ["NICKEL", 5],
  ["PENNY", 1],
];

// === 3. HÀM LOGIC TÍNH TOÁN (CORE LOGIC) ===

/**
 * Tính toán tiền thối dựa trên giá, tiền mặt và tiền trong ngăn kéo.
 * Đây là một hàm thuần túy (pure function), không làm thay đổi biến bên ngoài.
 * @param {number} priceInDollars - Giá của món hàng (ví dụ: 1.87).
 * @param {number} cashInDollars - Tiền khách đưa (ví dụ: 5.00).
 * @param {Array<Array<string, number>>} currentCid - Mảng tiền trong ngăn kéo hiện tại.
 * @returns {object} - Một object chứa kết quả: { status, change, newCid }.
 */
function calculateTransaction(priceInDollars, cashInDollars, currentCid) {
  // --- Bước 1: Chuẩn bị dữ liệu ---
  // Chuyển đổi tất cả giá trị tiền tệ sang CENTS để tránh lỗi làm tròn với số thập phân trong JavaScript.
  const priceInCents = Math.round(priceInDollars * 100); // Giá sản phẩm (cents).
  const cashInCents = Math.round(cashInDollars * 100); // Tiền khách đưa (cents).
  let changeNeededInCents = cashInCents - priceInCents; // Số tiền cần thối lại (cents).

  let changeToGive = []; // Mảng sẽ chứa các mệnh giá tiền thối lại, ví dụ: [['QUARTER', 0.5]].
  let status = ""; // Trạng thái của giao dịch: 'OPEN', 'CLOSED', hoặc 'INSUFFICIENT_FUNDS'.

  // Tạo một bản sao của `cid` và chuyển giá trị sang Cents, đồng thời đảo ngược để có thứ tự từ lớn đến nhỏ.
  // Việc này đảm bảo hàm không thay đổi mảng `cid` gốc (nguyên tắc của hàm thuần túy).
  let cidInCents = currentCid
    .map((arr) => [arr[0], Math.round(arr[1] * 100)])
    .reverse();

  // Tính tổng số tiền có trong ngăn kéo (tính bằng Cents).
  let totalCidInCents = cidInCents.reduce((sum, arr) => sum + arr[1], 0);

  // --- Bước 2: Xác định trạng thái ban đầu của giao dịch ---
  if (totalCidInCents < changeNeededInCents) {
    status = "INSUFFICIENT_FUNDS"; // Không đủ tiền trong ngăn kéo để thối.
  } else if (totalCidInCents === changeNeededInCents) {
    status = "CLOSED"; // Số tiền trong ngăn kéo vừa bằng số tiền cần thối.
  } else {
    status = "OPEN"; // Ngăn kéo có đủ tiền và sẽ còn lại tiền sau khi thối.
  }

  // Nếu không đủ tiền, không cần tính toán thêm, trả về kết quả ngay.
  if (status === "INSUFFICIENT_FUNDS") {
    return { status: "INSUFFICIENT_FUNDS", change: [], newCid: currentCid };
  }

  // --- Bước 3: Thuật toán chia tiền thối (Greedy Algorithm) ---
  // Lặp qua từng mệnh giá từ lớn nhất đến nhỏ nhất.
  for (let i = 0; i < denominations.length; i++) {
    let denomName = denominations[i][0]; // Tên mệnh giá, ví dụ: 'QUARTER'.
    let denomValue = denominations[i][1]; // Giá trị mệnh giá (cents), ví dụ: 25.
    let amountToGive = 0; // Số tiền sẽ thối cho mệnh giá này (cents).

    let amountInDrawer = cidInCents[i][1]; // Số tiền của mệnh giá này có trong ngăn kéo.

    // Chừng nào tiền cần thối vẫn lớn hơn hoặc bằng mệnh giá hiện tại, và trong ngăn kéo vẫn còn mệnh giá đó.
    while (changeNeededInCents >= denomValue && amountInDrawer > 0) {
      changeNeededInCents -= denomValue; // Giảm số tiền cần thối.
      cidInCents[i][1] -= denomValue; // Trừ tiền từ bản sao của ngăn kéo.
      amountInDrawer = cidInCents[i][1]; // Cập nhật lại số tiền còn trong ngăn kéo cho mệnh giá này.
      amountToGive += denomValue; // Tăng số tiền đã thối của mệnh giá này.
    }

    // Nếu có thối tiền ở mệnh giá này, thêm vào mảng kết quả.
    if (amountToGive > 0) {
      changeToGive.push([denomName, amountToGive / 100]); // Thêm vào mảng và chuyển lại sang ĐÔ LA.
    }
  }

  // --- Bước 4: Kiểm tra cuối cùng và trả về kết quả ---
  // Nếu sau khi lặp qua tất cả các mệnh giá mà vẫn còn tiền cần thối (changeNeededInCents > 0),
  // điều đó có nghĩa là không có đủ mệnh giá phù hợp để thối.
  if (Math.round(changeNeededInCents) > 0) {
    return { status: "INSUFFICIENT_FUNDS", change: [], newCid: currentCid };
  }

  // Giao dịch thành công. Chuẩn bị dữ liệu để trả về.
  // Đảo ngược lại `cidInCents` về thứ tự ban đầu (nhỏ đến lớn) và chuyển giá trị về đô la.
  let newCid = cidInCents.reverse().map((arr) => [arr[0], arr[1] / 100]);

  // Trả về một object chứa trạng thái, mảng tiền thối, và trạng thái mới của ngăn kéo.
  return { status: status, change: changeToGive, newCid: newCid };
}

// === 4. CÁC HÀM CẬP NHẬT GIAO DIỆN (DOM MANIPULATION) ===

/**
 * Định dạng và hiển thị kết quả giao dịch ra giao diện.
 * @param {string} status - Trạng thái giao dịch ('OPEN', 'CLOSED', 'INSUFFICIENT_FUNDS').
 * @param {Array<Array<string, number>>} changeArray - Mảng tiền thối.
 */
function formatAndDisplay(status, changeArray) {
  changeDueDiv.style.display = "block"; // Hiển thị khu vực kết quả.
  let outputString = `Status: ${status}`; // Bắt đầu chuỗi kết quả với trạng thái.

  // Nếu trạng thái là không đủ tiền, chỉ hiển thị trạng thái.
  if (status === "INSUFFICIENT_FUNDS") {
    changeDueDiv.innerHTML = outputString;
    return;
  }

  // Xử lý trường hợp đặc biệt khi ngăn kéo đóng nhưng không có gì để thối (ví dụ: cash = price và cid = 0).
  // Trường hợp cash === price đã được xử lý bên ngoài, nhưng đây là một lớp bảo vệ.
  if (status === "CLOSED" && changeArray.length === 0) {
    changeDueDiv.innerHTML = outputString;
    return;
  }

  // Chuyển mảng tiền thối (ví dụ: [['QUARTER', 0.5]]) thành một chuỗi các dòng văn bản.
  let changeStrings = changeArray.map((arr) => `${arr[0]}: $${arr[1]}`);

  // Nối chuỗi tiền thối vào chuỗi kết quả và hiển thị ra màn hình.
  outputString += "<br>" + changeStrings.join("<br>");
  changeDueDiv.innerHTML = outputString;
}

/**
 * Cập nhật và hiển thị trạng thái hiện tại của ngăn kéo tiền (cid) lên giao diện.
 */
const displayCid = () => {
  // Xóa nội dung cũ và thêm lại tiêu đề.
  cidDisplay.innerHTML = "<h3>Cash in Drawer:</h3>";

  // Duyệt qua mảng `cid` và tạo một dòng <p> cho mỗi mệnh giá.
  cid.forEach((item) => {
    const name = item[0];
    const amount = item[1];
    // Thêm dòng mới vào khu vực hiển thị, định dạng số tiền có 2 chữ số thập phân.
    cidDisplay.innerHTML += `<p>${name}: $${amount.toFixed(2)}</p>`;
  });
};
// Gọi hàm này một lần khi tải trang để hiển thị trạng thái ban đầu của ngăn kéo.
displayCid();

// === 5. BỘ LẮNG NGHE SỰ KIỆN (EVENT LISTENERS) ===

// Gắn một sự kiện 'click' vào nút "Purchase".
purchaseButton.addEventListener("click", function () {
  // Lấy giá trị từ ô nhập liệu và chuyển thành số.
  const cashValue = parseFloat(cashInput.value);
  const priceValue = price; // Sử dụng biến `price` toàn cục.

  // --- Bước 1: Kiểm tra đầu vào (Input Validation) ---
  // Nếu đầu vào không phải là số hoặc là số âm.
  if (isNaN(cashValue) || cashValue < 0) {
    alert("Invalid input. Please enter a valid number.");
    cashInput.value = ""; // Xóa ô nhập liệu.
    return; // Dừng hàm.
  }

  // --- Bước 2: Xử lý các trường hợp đơn giản ---
  // Nếu khách không đủ tiền mua hàng.
  if (cashValue < priceValue) {
    alert("Customer does not have enough money to purchase the item");
    cashInput.value = ""; // Xóa ô nhập liệu.
    return; // Dừng hàm.
  }

  // Nếu khách trả tiền vừa đủ.
  if (cashValue === priceValue) {
    changeDueDiv.style.display = "block"; // Hiển thị khu vực kết quả.
    changeDueDiv.textContent = "No change due - customer paid with exact cash";
    cashInput.value = ""; // Xóa ô nhập liệu.
    return; // Dừng hàm.
  }

  // --- Bước 3: Gọi hàm logic chính để thực hiện tính toán ---
  const result = calculateTransaction(priceValue, cashValue, cid);

  // --- Bước 4: Cập nhật trạng thái chương trình ---
  // Nếu giao dịch không thất bại (tức là không phải 'INSUFFICIENT_FUNDS').
  if (result.status !== "INSUFFICIENT_FUNDS") {
    cid = result.newCid; // Cập nhật biến `cid` toàn cục với trạng thái mới của ngăn kéo.
    displayCid(); // Hiển thị lại trạng thái mới của ngăn kéo lên giao diện.
  }

  // --- Bước 5: Hiển thị kết quả cuối cùng ---
  formatAndDisplay(result.status, result.change);

  // --- Bước 6: Dọn dẹp ---
  cashInput.value = ""; // Xóa ô nhập liệu để chuẩn bị cho lần nhập tiếp theo.
});
