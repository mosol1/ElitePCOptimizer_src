using System;
using System.Runtime.InteropServices;
using LibreHardwareMonitor.Hardware;

namespace GPUUtilizationMonitor
{
    // Define the COM-visible interface
    [ComVisible(true)]
    [Guid("401AF325-CB56-4A5D-A08D-AD61D13377FA")]
    public interface IGPUUtilization
    {
        float GetGPUUtilization();
        void Dispose();
    }

    // Implement the COM-visible class
    [ComVisible(true)]
    [Guid("401AF325-CB56-4A5D-A08D-AD61D13377FA")]
    [ClassInterface(ClassInterfaceType.None)]
    [ProgId("GPUUtilizationMonitor.GPUUtilization")]
    public class GPUUtilization : IGPUUtilization, IDisposable
    {
        private Computer computer;

        public GPUUtilization()
        {
            computer = new Computer
            {
                IsGpuEnabled = true
            };
            computer.Open();
        }

        public float GetGPUUtilization()
        {
            float utilization = 0;
            foreach (var hardware in computer.Hardware)
            {
                if (hardware.HardwareType == HardwareType.GpuNvidia || hardware.HardwareType == HardwareType.GpuAmd)
                {
                    hardware.Update();
                    foreach (var sensor in hardware.Sensors)
                    {
                        if (sensor.SensorType == SensorType.Load && sensor.Name.Contains("GPU Core"))
                        {
                            utilization = sensor.Value ?? 0;
                            break;
                        }
                    }
                }
            }
            return utilization;
        }

        public void Dispose()
        {
            computer.Close();
        }
    }
}