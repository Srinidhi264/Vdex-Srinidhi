/**
 * @scure/btc-signer Alternative Service
 * Modern, audited Bitcoin library with proper PSBT support
 * 
 * Based on research findings:
 * - @scure/btc-signer has built-in PSBT support
 * - Designed to be minimal and audited
 * - Explicitly supports SegWit (P2WPKH)
 */

import { P2WPKH } from '@scure/btc-signer';
import { hex } from '@scure/btc-signer';

class ScureBTCSignerService {
  constructor(network = 'testnet') {
    this.network = network;
    this.networkConfig = this.getNetworkConfig();
  }

  getNetworkConfig() {
    return {
      testnet: {
        bech32: 'tb',
        pubKeyHash: 0x6f,
        scriptHash: 0xc4,
        wif: 0xef
      },
      mainnet: {
        bech32: 'bc',
        pubKeyHash: 0x00,
        scriptHash: 0x05,
        wif: 0x80
      }
    }[this.network];
  }

  /**
   * Create P2WPKH address from public key
   */
  createP2WPKHAddress(publicKey) {
    try {
      const p2wpkh = new P2WPKH(publicKey, this.networkConfig);
      return p2wpkh.address;
    } catch (error) {
      throw new Error(`Failed to create P2WPKH address: ${error.message}`);
    }
  }

  /**
   * Create transaction using @scure/btc-signer
   * This replaces bitcoinjs-lib transaction creation
   */
  async createTransaction(inputs, outputs, privateKey) {
    try {
      console.log('🔄 Creating transaction with @scure/btc-signer...');
      
      // Convert private key to hex
      const privateKeyHex = typeof privateKey === 'string' ? privateKey : privateKey.toString('hex');
      
      // Create transaction builder
      const tx = new Transaction();
      
      // Add inputs
      inputs.forEach(input => {
        tx.addInput({
          txid: input.txId,
          vout: input.outputIndex,
          prevOut: {
            scriptPubKey: this.createP2WPKHScript(input.address),
            value: input.value
          }
        });
      });
      
      // Add outputs
      outputs.forEach(output => {
        tx.addOutput({
          scriptPubKey: this.createP2WPKHScript(output.address),
          value: output.value
        });
      });
      
      // Sign inputs
      inputs.forEach((input, index) => {
        tx.sign(index, privateKeyHex);
      });
      
      // Finalize transaction
      const txHex = tx.finalize();
      
      console.log('✅ Transaction created with @scure/btc-signer');
      console.log('📄 Transaction hex:', txHex);
      
      return {
        hex: txHex,
        complete: true
      };
    } catch (error) {
      console.error('❌ Failed to create transaction with @scure/btc-signer:', error.message);
      throw error;
    }
  }

  /**
   * Create P2WPKH script for address
   */
  createP2WPKHScript(address) {
    try {
      // Decode bech32 address to get script
      const decoded = bech32.decode(address);
      if (decoded.prefix !== this.networkConfig.bech32) {
        throw new Error('Invalid address prefix');
      }
      
      // Convert to script
      const script = Buffer.from(decoded.words, 'bech32');
      return script.toString('hex');
    } catch (error) {
      throw new Error(`Failed to create P2WPKH script: ${error.message}`);
    }
  }

  /**
   * Validate transaction structure
   */
  validateTransaction(txHex) {
    try {
      console.log('🔄 Validating transaction structure...');
      
      const txBuffer = Buffer.from(txHex, 'hex');
      
      // Basic validation
      if (txBuffer.length < 10) {
        throw new Error('Transaction too short');
      }
      
      // Check version
      const version = txBuffer.readUInt32LE(0);
      console.log('📊 Version:', version);
      
      // Check inputs
      const inputCount = this.readVarInt(txBuffer, 4);
      console.log('📊 Inputs:', inputCount);
      
      // Check outputs
      let offset = 4 + this.getVarIntSize(inputCount);
      for (let i = 0; i < inputCount; i++) {
        offset += 32 + 4 + 1 + 4; // txid + vout + scriptLen + sequence
        const scriptLen = txBuffer.readUInt8(offset - 5);
        offset += scriptLen;
      }
      
      const outputCount = this.readVarInt(txBuffer, offset);
      console.log('📊 Outputs:', outputCount);
      
      // Check witness
      offset += this.getVarIntSize(outputCount);
      for (let i = 0; i < outputCount; i++) {
        offset += 8 + 1; // value + scriptLen
        const scriptLen = txBuffer.readUInt8(offset - 1);
        offset += scriptLen;
      }
      
      // Check if witness marker is present
      if (txBuffer.length > offset + 2) {
        const marker = txBuffer.readUInt8(offset);
        const flag = txBuffer.readUInt8(offset + 1);
        
        if (marker === 0x00 && flag === 0x01) {
          console.log('🎯 Witness data present - SegWit transaction!');
          return true;
        }
      }
      
      console.log('📝 Legacy transaction (no witness)');
      return true;
    } catch (error) {
      console.error('❌ Transaction validation failed:', error.message);
      return false;
    }
  }

  /**
   * Read variable-length integer
   */
  readVarInt(buffer, offset) {
    const first = buffer.readUInt8(offset);
    if (first < 0xfd) return first;
    if (first === 0xfd) return buffer.readUInt16LE(offset + 1);
    if (first === 0xfe) return buffer.readUInt32LE(offset + 1);
    return buffer.readUInt32LE(offset + 1) + (buffer.readUInt32LE(offset + 5) * 0x100000000);
  }

  /**
   * Get variable-length integer size
   */
  getVarIntSize(value) {
    if (value < 0xfd) return 1;
    if (value <= 0xffff) return 3;
    if (value <= 0xffffffff) return 5;
    return 9;
  }
}

export default ScureBTCSignerService;
