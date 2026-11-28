// TI TMP117 I2C model for Renode (no built-in one). Registers the Zephyr tmp116 driver touches:
// 0x00 temperature (7.8125 m°C/LSB), 0x01 config (DATA_READY always set), 0x0F device ID = 0x0117.
// Set from monitor:  sysbus.twi0.temp Temperature 39.5
using System;
using Antmicro.Renode.Peripherals.I2C;
using Antmicro.Renode.Peripherals.Sensor;

namespace Antmicro.Renode.Peripherals.Sensors
{
    public class TMP117 : II2CPeripheral, ITemperatureSensor
    {
        public TMP117()
        {
            Reset();
        }

        public decimal Temperature { get; set; } = 38.5m; // bovine normal-ish

        public void Reset()
        {
            pointer = 0;
            config = 0x0220; // datasheet reset value
        }

        public void Write(byte[] data)
        {
            if(data.Length == 0)
            {
                return;
            }
            pointer = data[0];
            if(data.Length >= 3 && pointer == 0x01)
            {
                config = (ushort)((data[1] << 8) | data[2]);
            }
        }

        public byte[] Read(int count = 1)
        {
            ushort v;
            switch(pointer)
            {
                case 0x00: v = (ushort)(short)Math.Round(Temperature / 0.0078125m); break;
                case 0x01: v = (ushort)(config | 0x2000); break;
                case 0x0F: v = 0x0117; break;
                default: v = 0; break;
            }
            return new byte[] { (byte)(v >> 8), (byte)v };
        }

        public void FinishTransmission()
        {
        }

        private ushort config;
        private byte pointer;
    }
}
