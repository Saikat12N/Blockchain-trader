const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MoneyToken", function () {
  let moneyToken;
  let owner, user1, user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    const MoneyToken = await ethers.getContractFactory("MoneyToken");
    moneyToken = await MoneyToken.deploy();
    await moneyToken.waitForDeployment();
  });

  describe("Welcome Bonus", function () {
    it("Should issue 1000 tokens as welcome bonus", async function () {
      await moneyToken.issueWelcomeBonus(user1.address);
      const balance = await moneyToken.getBalance(user1.address);
      expect(balance).to.equal(ethers.parseEther("1000"));
    });

    it("Should not allow welcome bonus twice", async function () {
      await moneyToken.issueWelcomeBonus(user1.address);
      await expect(
        moneyToken.issueWelcomeBonus(user1.address)
      ).to.be.revertedWith("Welcome bonus already claimed");
    });

    it("Should only allow owner to issue welcome bonus", async function () {
      await expect(
        moneyToken.connect(user1).issueWelcomeBonus(user2.address)
      ).to.be.reverted;
    });
  });

  describe("Buy Tokens", function () {
    it("Should allow buying tokens with ETH", async function () {
      const tokensAmount = ethers.parseEther("500");
      const ethRequired = ethers.parseEther("0.5"); // 500 tokens = 0.5 ETH

      await moneyToken.connect(user1).buyTokens(tokensAmount, { value: ethRequired });
      const balance = await moneyToken.getBalance(user1.address);
      expect(balance).to.equal(tokensAmount);
    });

    it("Should refund excess ETH", async function () {
      const tokensAmount = ethers.parseEther("500");
      const ethRequired = ethers.parseEther("0.5");
      const excessEth = ethers.parseEther("0.2");

      const initialBalance = await ethers.provider.getBalance(user1.address);
      const tx = await moneyToken.connect(user1).buyTokens(tokensAmount, { 
        value: ethRequired + excessEth 
      });
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed * receipt.gasPrice;

      const finalBalance = await ethers.provider.getBalance(user1.address);
      const expectedBalance = initialBalance - ethRequired - gasUsed;
      
      expect(finalBalance).to.be.closeTo(expectedBalance, ethers.parseEther("0.001"));
    });

    it("Should revert if insufficient ETH sent", async function () {
      const tokensAmount = ethers.parseEther("500");
      const insufficientEth = ethers.parseEther("0.1");

      await expect(
        moneyToken.connect(user1).buyTokens(tokensAmount, { value: insufficientEth })
      ).to.be.revertedWith("Insufficient ETH sent");
    });
  });

  describe("Token Transfers", function () {
    it("Should allow token transfers between users", async function () {
      await moneyToken.issueWelcomeBonus(user1.address);
      const transferAmount = ethers.parseEther("100");

      await moneyToken.connect(user1).safeTransferFrom(
        user1.address,
        user2.address,
        0, // MONEY_TOKEN_ID
        transferAmount,
        "0x"
      );

      const user1Balance = await moneyToken.getBalance(user1.address);
      const user2Balance = await moneyToken.getBalance(user2.address);

      expect(user1Balance).to.equal(ethers.parseEther("900"));
      expect(user2Balance).to.equal(transferAmount);
    });
  });
});