let currentAmount = 0;
let currentNote = "";
let generatedLink = "";
let walletAccount = null;
let walletAddress = null;

window.onload = function(){
  const params = new
  URLSearchParams(window.location.search);

  const amount = params.get("amount");
  const note = params.get("note");

  if(amount) {
    currentAmount = amount;
    currentNote = note || "";

    document.getElementById("payAmount").innerText = "$ " + amount;
    document.getElementById("payNote").innerText = note;

    showScreen("screen-pay");
  }
};

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen =>{
    screen.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");
}

function generateLink() {
  const amount = document.getElementById("amount").value;
  const note = document.getElementById("note").value;

  if (!amount) return alert("Enter amount");

  const link = `${window.location.origin}${window.location.pathname}?amount=${amount}&note=${encodeURIComponent(note)}`;

  generatedLink = link;
  currentAmount = amount;
  currentNote = note;

  document.getElementById("paymentLink").innerText = link;

  QRCode.toDataURL(link, function (err, url) {
    if (err) return console.error(err);

    document.getElementById("qr").innerHTML = `<img src="${url}" />`;
  });

  showScreen("screen-link");
}

function copyLink() {
  navigator.clipboard.writeText(generatedLink);

  const msg = document.getElementById("copyMsg");
  msg.classList.remove("hidden");

  setTimeout(() => msg.classList.add("hidden"), 1500);
}

function shareLink() {
  if(navigator.share) {
    navigator.share({
      title:"Payment Link",
      text:"Complete this payment",
      url:generatedLink
    });
  }else{
    alert("Sharing not supported");
  }
}

function goToPay() {
  if (!generatedLink) {
    alert("Generate link first");
    return;
  }

  window.location.href = generatedLink;
}

async function payNow(event) {
  const btn = event.target;

  if (!walletAccount) {
    alert("Connect wallet first");
    return;
  }

  btn.innerText = "Processing...";
  btn.disabled = true;

  try {
    const ETH_CONTRACT =
      "0x049d36570d4e46f48e99674bd3fcc84644ddd6b96f7c741b1562b82f9e004dc7";

    const RECEIVER =
      "0xYOUR_WALLET_ADDRESS";

    const amountInWei = BigInt(Math.floor(currentAmount * 1e18)).toString();

    const tx = await walletAccount.execute({
      contractAddress: ETH_CONTRACT,
      entrypoint: "transfer",
      calldata: [
        RECEIVER,
        amountInWei,
        "0"
      ]
    });

    console.log("TX HASH:", tx.transaction_hash);

    // Show success
    document.getElementById("successText").innerText =
      "Payment sent!\nTx: " + tx.transaction_hash;

    showScreen("screen-success");

  } catch (err) {
    console.error(err);
    alert("Transaction failed");

    btn.innerText = "Pay with Starkzap";
    btn.disabled = false;
  }
}

function resetApp() {
  window.location.href = window.location.pathname;
}

async function connectWallet() {
  if (!window.starknet) {
    alert("Please install ArgentX or Braavos wallet");
    return;
  }

  try {
    await window.starknet.enable();

    walletAccount = window.starknet.account;
    walletAddress = window.starknet.selectedAddress;

    console.log("Connected:", walletAddress);


    const btn = document.querySelector("#screen-pay button");
    btn.innerText = "Wallet Connected ✅";
    btn.disabled = true;

  } catch (err) {
    console.error(err);
    alert("Wallet connection failed");
  }
}