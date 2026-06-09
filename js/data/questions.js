/* ============================================================
   Practice question bank -> window.QUESTIONS
   Common fields: { id, lecture, type, important? }
   mcq:   { q, options:[], answer:index, explanation }
   tf:    { q, answer:bool, explanation }
   fill:  { q, answer:"term", accept:[alts lowercased], explanation }
   match: { q, pairs:[{left,right}], explanation }   (rights scrambled by app)
   short: { q, scenario?, model:"...", keywords?:[], explanation? }
   Content derived from Lectures 1-8.
   ============================================================ */
window.QUESTIONS = [
  /* ===================== Lecture 1 ===================== */
  {
    id: "l1q1", lecture: "l1", type: "mcq", important: true,
    q: "Which of the following is **NOT** one of the five essential characteristics of cloud computing?",
    options: ["On-demand self-service", "Broad network access", "Permanent local storage", "Measured service"],
    answer: 2,
    explanation: "The five characteristics are on-demand self-service, broad network access, resource pooling, rapid elasticity, and measured service.",
  },
  {
    id: "l1q2", lecture: "l1", type: "mcq", important: true,
    q: "A consumer provisioning server time and storage automatically without human interaction with the provider describes which characteristic?",
    options: ["Resource pooling", "On-demand self-service", "Rapid elasticity", "Measured service"],
    answer: 1,
    explanation: "On-demand self-service = provisioning capabilities automatically without provider interaction.",
  },
  {
    id: "l1q3", lecture: "l1", type: "tf", important: true,
    q: "In cloud computing, metering is the same thing as billing.",
    answer: false,
    explanation: "Metering is not billing, although billing is based on metering (measured service).",
  },
  {
    id: "l1q4", lecture: "l1", type: "fill",
    q: "The organization whose widely-cited definition describes cloud computing as on-demand network access to a shared pool of configurable resources is ____.",
    answer: "NIST", accept: ["national institute of standards and technology"],
    explanation: "NIST authored the classic cloud computing definition.",
  },
  {
    id: "l1q5", lecture: "l1", type: "mcq", important: true,
    q: "Google Translate, accessed through a browser with no install or maintenance for the user, is an example of which service model?",
    options: ["IaaS", "PaaS", "SaaS", "DaaS"],
    answer: 2,
    explanation: "SaaS delivers complete applications over the Internet, accessed via a browser.",
  },
  {
    id: "l1q6", lecture: "l1", type: "match", important: true,
    q: "Match each service model to what it primarily delivers.",
    pairs: [
      { left: "IaaS", right: "Compute, storage, and network resources" },
      { left: "PaaS", right: "OS, middleware, and runtime platform" },
      { left: "SaaS", right: "Complete applications over the Internet" },
    ],
    explanation: "Going up the stack the provider manages more: IaaS → PaaS → SaaS.",
  },
  {
    id: "l1q7", lecture: "l1", type: "mcq", important: true,
    q: "Which deployment model combines two or more cloud types, keeping core data on-premises while using public cloud for cost efficiency?",
    options: ["Public cloud", "Private cloud", "Hybrid cloud", "Community cloud"],
    answer: 2,
    explanation: "Hybrid cloud mixes cloud types; downside is complex setup/compatibility.",
  },
  {
    id: "l1q8", lecture: "l1", type: "mcq",
    q: "Which statement best distinguishes parallel from distributed computing?",
    options: [
      "Parallel computing always uses the Internet; distributed does not",
      "In distributed computing each computer has its own memory; parallel may use shared or distributed memory",
      "Distributed computing only runs on a single CPU",
      "Parallel computing cannot break a problem into parts",
    ],
    answer: 1,
    explanation: "The key difference is memory: distributed = each computer has its own memory.",
  },
  {
    id: "l1q9", lecture: "l1", type: "fill",
    q: "A special type of distributed computing that aggregates dispersed resources so users feel they have a single super virtual computer is called ____ computing.",
    answer: "grid", accept: ["grid computing"],
    explanation: "Grid computing aggregates resources into a virtual super computer.",
  },
  {
    id: "l1q10", lecture: "l1", type: "short",
    q: "List and briefly explain any three of the five essential characteristics of cloud computing.",
    model: "Any three of: (1) On-demand self-service — provision resources automatically without provider interaction; (2) Broad network access — reachable from any device over the network; (3) Resource pooling — provider resources pooled and finely divided to serve many consumers; (4) Rapid elasticity — scale resources out/in quickly; (5) Measured service — usage automatically metered.",
    keywords: ["on-demand self-service", "broad network access", "resource pooling", "rapid elasticity", "measured service"],
  },
  {
    id: "l1q11", lecture: "l1", type: "tf",
    q: "Cloud computing is best understood as a single technology rather than a service delivery model.",
    answer: false,
    explanation: "Cloud computing is primarily a service delivery model, not a single technology.",
  },

  /* ===================== Lecture 2 ===================== */
  {
    id: "l2q1", lecture: "l2", type: "mcq", important: true,
    q: "What is the primary benefit of virtualization?",
    options: ["Lower network latency", "Higher resource utilization", "Eliminating the need for an OS", "Removing the need for CPUs"],
    answer: 1,
    explanation: "Running many VMs (each with its own OS) on one server improves resource utilization.",
  },
  {
    id: "l2q2", lecture: "l2", type: "fill", important: true,
    q: "The virtualization software layer between the host OS and guest OS is called the ____ (also known as the VMM).",
    answer: "hypervisor", accept: ["vmm", "virtual machine monitor"],
    explanation: "The hypervisor (Virtual Machine Monitor) manages VMs.",
  },
  {
    id: "l2q3", lecture: "l2", type: "mcq", important: true,
    q: "Which is a Type 1 (bare-metal) hypervisor?",
    options: ["VMware Workstation", "Virtual PC", "VMware ESX Server", "Microsoft Word"],
    answer: 2,
    explanation: "VMware ESX Server, Citrix XenServer, and FusionCompute are Type 1; VMware Workstation/Virtual PC are Type 2.",
  },
  {
    id: "l2q4", lecture: "l2", type: "tf", important: true,
    q: "A Type 2 (hosted) hypervisor runs as an application on top of a host operating system.",
    answer: true,
    explanation: "Type 2 hypervisors run as a program in the host OS; Type 1 run directly on hardware.",
  },
  {
    id: "l2q5", lecture: "l2", type: "match", important: true,
    q: "Match each virtualization characteristic to its description.",
    pairs: [
      { left: "Partitioning", right: "Allocates server resources to multiple VMs" },
      { left: "Isolation", right: "One VM crashing does not affect others" },
      { left: "Encapsulation", right: "A VM is saved as hardware-independent files" },
      { left: "Hardware independence", right: "Migrate a VM regardless of underlying hardware" },
    ],
    explanation: "The four characteristics: partitioning, isolation, encapsulation, hardware independence.",
  },
  {
    id: "l2q6", lecture: "l2", type: "mcq", important: true,
    q: "Which CPU virtualization technique requires modifying the guest OS so it uses hypercalls?",
    options: ["Full virtualization", "Paravirtualization", "Binary translation", "Emulation"],
    answer: 1,
    explanation: "Paravirtualization (Xen) modifies the guest OS to use hypercalls; full virtualization needs no guest change.",
  },
  {
    id: "l2q7", lecture: "l2", type: "mcq", important: true,
    q: "In CPU protection rings, which ring has direct access to hardware (typically only the OS and drivers)?",
    options: ["Ring 0", "Ring 1", "Ring 2", "Ring 3"],
    answer: 0,
    explanation: "Ring 0 is the most privileged with direct hardware access; Ring 3 is least privileged.",
  },
  {
    id: "l2q8", lecture: "l2", type: "fill",
    q: "Memory virtualization translates addresses along the path VA → PA → ____ (machine memory).",
    answer: "MA", accept: ["machine memory", "machine address"],
    explanation: "VA (VM virtual) → PA (physical) → MA (machine memory); the hypervisor maps PA → MA.",
  },
  {
    id: "l2q9", lecture: "l2", type: "tf",
    q: "Full virtualization was first proposed and implemented by VMware and uses binary translation.",
    answer: true,
    explanation: "VMware first implemented full virtualization, performing binary translation on VM requests.",
  },
  {
    id: "l2q10", lecture: "l2", type: "short", important: true,
    q: "Compare Type 1 and Type 2 hypervisors, including one advantage and one disadvantage of each.",
    model: "Type 1 (bare-metal) runs directly on hardware with no host OS (e.g. VMware ESX). Advantage: VMs run independent of a host OS, better performance/isolation. Disadvantage: the virtualization-layer kernel is hard to develop. Type 2 (hosted) runs as an application on a host OS (e.g. VMware Workstation). Advantage: easy to implement. Disadvantage: limited resources (shared with host OS) and high performance overhead.",
    keywords: ["bare-metal", "hosted", "host OS", "performance overhead", "easy to implement"],
  },

  /* ===================== Lecture 3 ===================== */
  {
    id: "l3q1", lecture: "l3", type: "mcq", important: true,
    q: "Which I/O virtualization method offers the best performance but couples each device to a single VM and requires special hardware?",
    options: ["Emulation (full virtualization)", "Paravirtualization", "IO-through (passthrough)", "Binary translation"],
    answer: 2,
    explanation: "IO-through / hardware-assisted gives near-native performance but each device is limited to one VM and needs special hardware.",
  },
  {
    id: "l3q2", lecture: "l3", type: "tf", important: true,
    q: "In I/O emulation (full virtualization), the guest OS must be modified to support I/O virtualization.",
    answer: false,
    explanation: "Emulation requires no guest OS modification, but it has high performance cost. Paravirtualization is the one that modifies the guest.",
  },
  {
    id: "l3q3", lecture: "l3", type: "fill", important: true,
    q: "KVM is a Linux ____ module that turns a physical machine into a hypervisor.",
    answer: "kernel", accept: ["kernel module"],
    explanation: "KVM (Kernel-based Virtual Machine) is a Linux kernel module.",
  },
  {
    id: "l3q4", lecture: "l3", type: "mcq", important: true,
    q: "In a KVM system, what is the primary role of QEMU?",
    options: ["Initialize the CPU hardware", "Enable virtualization mode", "Emulate I/O devices", "Run the guest in VM mode"],
    answer: 2,
    explanation: "The KVM module handles CPU/memory and enables virtualization; QEMU emulates I/O devices.",
  },
  {
    id: "l3q5", lecture: "l3", type: "mcq", important: true,
    q: "Which Xen domain is privileged, created first, and manages all other domains with direct hardware access?",
    options: ["DomU", "Dom0", "DomX", "HVM"],
    answer: 1,
    explanation: "Dom0 is the privileged control domain; DomU domains are unprivileged guests.",
  },
  {
    id: "l3q6", lecture: "l3", type: "tf", important: true,
    q: "Xen is a Type 1 (bare-metal) hypervisor based on paravirtualization.",
    answer: true,
    explanation: "Xen runs directly on hardware (Type 1) and uses paravirtualization (modified guest OS).",
  },
  {
    id: "l3q7", lecture: "l3", type: "match", important: true,
    q: "Match each item to the correct description.",
    pairs: [
      { left: "KVM", right: "Linux kernel module, full virtualization" },
      { left: "Xen", right: "Bare-metal hypervisor, paravirtualization" },
      { left: "QEMU", right: "Emulates I/O devices in KVM" },
      { left: "Dom0", right: "Privileged Xen control domain" },
    ],
    explanation: "Core distinctions between KVM and Xen.",
  },
  {
    id: "l3q8", lecture: "l3", type: "fill",
    q: "The KVM optimization that uses a shared ring buffer between frontend and backend drivers to speed up I/O is called ____.",
    answer: "Virtio", accept: ["virtio"],
    explanation: "Virtio reduces I/O paths via a shared ring buffer (vring).",
  },
  {
    id: "l3q9", lecture: "l3", type: "short", important: true,
    q: "Compare KVM and Xen in terms of placement and virtualization technique.",
    model: "KVM is a module inside the Linux kernel; it runs as a Linux process and uses full virtualization to virtualize CPU and memory. Xen runs directly on hardware (bare-metal) and uses paravirtualization; its VMs run on Xen, with Dom0 (privileged) starting first and providing hardware access to DomU guests via frontend/backend drivers.",
    keywords: ["kernel module", "process", "bare-metal", "full virtualization", "paravirtualization", "Dom0", "DomU"],
  },

  /* ===================== Lecture 4 ===================== */
  {
    id: "l4q1", lecture: "l4", type: "mcq", important: true,
    q: "Traffic that does NOT pass through a router in a virtualized environment is called:",
    options: ["North-south traffic", "East-west traffic", "Uplink traffic", "Broadcast traffic"],
    answer: 1,
    explanation: "East-west traffic doesn't pass through a router; north-south does. The router is the demarcation point.",
  },
  {
    id: "l4q2", lecture: "l4", type: "fill", important: true,
    q: "A VLAN packet is an Ethernet frame with a 4-byte ____ tag that identifies the VLAN.",
    answer: "802.1Q", accept: ["802.1q", "dot1q", "8021q"],
    explanation: "The 802.1Q tag uniquely identifies the VLAN.",
  },
  {
    id: "l4q3", lecture: "l4", type: "mcq", important: true,
    q: "Which link type connects a switch to another switch or router and carries tagged frames of multiple VLANs?",
    options: ["Access link", "Trunk link", "Uplink", "Bridge link"],
    answer: 1,
    explanation: "Trunk links carry tagged frames between switches/routers; access links carry untagged frames to hosts.",
  },
  {
    id: "l4q4", lecture: "l4", type: "tf", important: true,
    q: "Devices in different VLANs can communicate directly using only their MAC addresses.",
    answer: false,
    explanation: "Same-VLAN devices communicate via MAC; different-VLAN devices cannot (broadcasts stay within a VLAN).",
  },
  {
    id: "l4q5", lecture: "l4", type: "mcq",
    q: "\"One speaks and all others listen\" — packets flooded across the entire broadcast domain — describes:",
    options: ["Unicast", "Broadcast", "Trunking", "Routing"],
    answer: 1,
    explanation: "Broadcast floods the whole domain; unicast is one-to-one.",
  },
  {
    id: "l4q6", lecture: "l4", type: "match",
    q: "Match each networking term to its role.",
    pairs: [
      { left: "Default gateway", right: "Protocol converter connecting different networks" },
      { left: "Router", right: "Forwards packets using a routing table" },
      { left: "VLAN", right: "Logical broadcast domain within a LAN" },
      { left: "Unicast", right: "One-to-one communication" },
    ],
    explanation: "Core network concepts from Lecture 4.",
  },
  {
    id: "l4q7", lecture: "l4", type: "mcq", important: true,
    q: "Which is a stated disadvantage of VLANs?",
    options: ["They cannot define broadcast domains", "They reduce LAN security", "They are not scalable (about 1000 hosts) and management can become complex", "They prevent fault isolation"],
    answer: 2,
    explanation: "VLAN disadvantages: limited scalability (~1000 hosts) and management complexity.",
  },
  {
    id: "l4q8", lecture: "l4", type: "short", important: true,
    q: "State two advantages of using VLANs.",
    model: "Any two of: defines broadcast domains (saves bandwidth and improves throughput); hardens LAN security (packets from different VLANs are separated/isolated); improves network robustness (a fault in one VLAN does not affect other VLANs).",
    keywords: ["broadcast domain", "security", "isolation", "robustness", "bandwidth"],
  },
  {
    id: "l4q9", lecture: "l4", type: "tf",
    q: "Internal network virtualization creates an emulated network in software on a single server using virtual switches.",
    answer: true,
    explanation: "Internal virtualization is software-based on one server; external combines physical networks.",
  },

  /* ===================== Lecture 5 ===================== */
  {
    id: "l5q1", lecture: "l5", type: "mcq", important: true,
    q: "A Layer-2 switch forwards frames based on which type of address?",
    options: ["IP address", "MAC address", "Port number", "URL"],
    answer: 1,
    explanation: "L2 switches operate at the data link layer using MAC addresses.",
  },
  {
    id: "l5q2", lecture: "l5", type: "mcq", important: true,
    q: "Which device combines the functionality of a switch and a router with built-in IP routing?",
    options: ["Layer-2 switch", "Layer-3 switch", "Hub", "Repeater"],
    answer: 1,
    explanation: "A Layer-3 switch acts as both a switch and a router.",
  },
  {
    id: "l5q3", lecture: "l5", type: "mcq", important: true,
    q: "With NAT-based VM networking, what key security benefit is provided?",
    options: ["The VM's IP address is concealed", "Frames are tagged with VLAN IDs", "Disks appear as local drives", "Memory is overcommitted"],
    answer: 0,
    explanation: "NAT translates (hides) the VM's source IP, protecting VM security.",
  },
  {
    id: "l5q4", lecture: "l5", type: "tf", important: true,
    q: "In bridged networking, the network bridge functions as a switch and the virtual NIC connects to a switch port.",
    answer: true,
    explanation: "Bridged = bridge acts as switch (broadcast mode); NAT = network acts as router.",
  },
  {
    id: "l5q5", lecture: "l5", type: "fill", important: true,
    q: "A virtual switch distributed across multiple physical servers is called a Distributed Virtual Switch, abbreviated ____.",
    answer: "DVS", accept: ["distributed virtual switch"],
    explanation: "A DVS spans physical servers, providing L2 connectivity and isolation.",
  },
  {
    id: "l5q6", lecture: "l5", type: "match",
    q: "Match each device to the TCP/IP layer it works at.",
    pairs: [
      { left: "Router / Layer-3 switch", right: "Layer 3 (network)" },
      { left: "Layer-2 switch / VLAN", right: "Layer 2 (data link)" },
      { left: "Cables, fibers, NIC", right: "Layer 1 (physical)" },
    ],
    explanation: "Devices map to TCP/IP layers as shown.",
  },
  {
    id: "l5q7", lecture: "l5", type: "mcq",
    q: "Which data center design merges the core and distribution layers and is used by smaller enterprises?",
    options: ["Three-tier design", "Two-tier (collapsed core)", "Spine-leaf", "Mesh"],
    answer: 1,
    explanation: "Two-tier (collapsed core) merges core+distribution; three-tier is for large enterprises.",
  },
  {
    id: "l5q8", lecture: "l5", type: "tf",
    q: "Out-of-band management carries management and service traffic over the same physical channel.",
    answer: false,
    explanation: "Out-of-band uses different physical lines; in-band shares one channel.",
  },
  {
    id: "l5q9", lecture: "l5", type: "short",
    q: "Explain the difference between bridged and NAT networking for VMs.",
    model: "In bridged networking the network bridge acts like a switch: the VM's virtual NIC connects to a switch port and shares the host's IP address range, communicating in broadcast mode (using MAC learning and packet forwarding). In NAT networking the network acts like a router: the VM has an IP in a different range and its source IP is translated to the physical network IP, which conceals the VM's IP and improves security.",
    keywords: ["bridge", "switch", "NAT", "router", "IP translation", "conceal IP"],
  },

  /* ===================== Lecture 6 ===================== */
  {
    id: "l6q1", lecture: "l6", type: "mcq", important: true,
    q: "Which RAID level uses striping for the fastest read/write but provides NO redundancy?",
    options: ["RAID 0", "RAID 1", "RAID 5", "RAID 6"],
    answer: 0,
    explanation: "RAID 0 (striping) is fastest but has no redundancy — one disk failure loses all data.",
  },
  {
    id: "l6q2", lecture: "l6", type: "mcq", important: true,
    q: "Which RAID level provides the best data security by mirroring all data to another disk?",
    options: ["RAID 0", "RAID 1", "RAID 5", "RAID 6"],
    answer: 1,
    explanation: "RAID 1 (mirroring) copies all data to a mirror disk — best data security.",
  },
  {
    id: "l6q3", lecture: "l6", type: "mcq", important: true,
    q: "Which statement about SAN vs NAS is correct?",
    options: [
      "NAS is block-based; SAN is file-based",
      "SAN-connected disks appear as local drives; NAS delivers network-mounted volumes (NFS/CIFS)",
      "NAS uses Fibre Channel only; SAN uses Ethernet only",
      "Both can only be accessed by a single host",
    ],
    answer: 1,
    explanation: "SAN = block (disks look local); NAS = file over Ethernet via NFS/CIFS.",
  },
  {
    id: "l6q4", lecture: "l6", type: "fill", important: true,
    q: "A block storage unit mapped to a host for read/write, used to provision volumes to application servers, is called a ____.",
    answer: "LUN", accept: ["logical unit number", "logical unit"],
    explanation: "LUN = Logical Unit Number.",
  },
  {
    id: "l6q5", lecture: "l6", type: "tf", important: true,
    q: "Distributed storage uses the RAID mechanism to protect data across servers.",
    answer: false,
    explanation: "Because drives are spread across servers, distributed storage uses a replication mechanism instead of RAID.",
  },
  {
    id: "l6q6", lecture: "l6", type: "match", important: true,
    q: "Match each storage term to its description.",
    pairs: [
      { left: "DAS", right: "Storage attached directly to one computer" },
      { left: "SAN", right: "Block-level networked storage (iSCSI/FC)" },
      { left: "NAS", right: "File-level storage over Ethernet (NFS/CIFS)" },
      { left: "RAID group", right: "Logical grouping of physical disks" },
    ],
    explanation: "Storage architecture terms from Lecture 6.",
  },
  {
    id: "l6q7", lecture: "l6", type: "mcq",
    q: "What distinguishes virtualized storage from non-virtualized storage?",
    options: [
      "Virtualized storage has a file system (e.g. NFS or virtual cluster FS)",
      "Non-virtualized storage always uses RAID 0",
      "Virtualized storage cannot be expanded",
      "Non-virtualized storage uses replication",
    ],
    answer: 0,
    explanation: "If a cluster has a file system it is virtualized; otherwise it directly invokes logical volumes.",
  },
  {
    id: "l6q8", lecture: "l6", type: "fill",
    q: "The file-sharing protocol used by NAS in Windows server environments is ____.",
    answer: "CIFS", accept: ["common internet file system"],
    explanation: "CIFS (Windows) and NFS (Linux) are used by NAS.",
  },
  {
    id: "l6q9", lecture: "l6", type: "short", important: true,
    q: "Explain why distributed storage uses replication instead of RAID, and how replication protects data.",
    model: "In distributed storage the hard drives are spread across different commodity servers with no central controller or disk enclosure, so the RAID mechanism cannot be applied. Instead a replication mechanism keeps identical copies of the data on different servers; reads are performed on one replica and writes on all replicas, so the failure of a single server does not cause data loss.",
    keywords: ["distributed across servers", "no controller", "replication", "copies", "single server failure"],
  },

  /* ===================== Lecture 7 ===================== */
  {
    id: "l7q1", lecture: "l7", type: "mcq", important: true,
    q: "Which cluster feature automatically migrates VMs from a failed host to a healthy host?",
    options: ["Load balancing", "High Availability (HA)", "Memory overcommitment", "Scalability"],
    answer: 1,
    explanation: "HA migrates VMs off a faulty node to keep services running.",
  },
  {
    id: "l7q2", lecture: "l7", type: "mcq", important: true,
    q: "Which memory overcommitment technique reclaims unused memory from one VM and allocates it to others, with applications unaware?",
    options: ["Memory sharing", "Memory ballooning", "Memory swapping", "Memory mirroring"],
    answer: 1,
    explanation: "Memory ballooning reclaims unused memory; sharing maps identical pages; swapping uses external storage.",
  },
  {
    id: "l7q3", lecture: "l7", type: "fill", important: true,
    q: "Adding compute, storage, or network resources to a VM while it is running is called ____.",
    answer: "hot-add", accept: ["hot add", "hotadd"],
    explanation: "Hot-add adds resources online (e.g. when CPU/memory hits 75%).",
  },
  {
    id: "l7q4", lecture: "l7", type: "tf", important: true,
    q: "A cloned VM and its source VM can safely run at the same time on the same LAN.",
    answer: false,
    explanation: "A clone copies the source's hostname and IP, so running both causes an IP conflict.",
  },
  {
    id: "l7q5", lecture: "l7", type: "mcq", important: true,
    q: "What does a VM snapshot capture?",
    options: [
      "Only the VM's disk size",
      "The complete VM state at a specific point in time so it can be restored",
      "Only network configuration",
      "A permanent deletion of the VM",
    ],
    answer: 1,
    explanation: "A snapshot records the complete VM state at a moment for later restore.",
  },
  {
    id: "l7q6", lecture: "l7", type: "match", important: true,
    q: "Match each memory overcommitment technique to its description.",
    pairs: [
      { left: "Memory sharing", right: "VMs share identical memory pages" },
      { left: "Memory ballooning", right: "Reclaim unused memory for other VMs" },
      { left: "Memory swapping", right: "External storage virtualized into memory" },
    ],
    explanation: "Three overcommitment techniques.",
  },
  {
    id: "l7q7", lecture: "l7", type: "tf",
    q: "After a VM template is created, it cannot be started or modified unless converted back to a VM.",
    answer: true,
    explanation: "Templates can't be started/modified, ensuring they aren't changed and don't consume compute resources.",
  },
  {
    id: "l7q8", lecture: "l7", type: "short", important: true,
    q: "Explain the difference between deploying a VM from a template and deploying via cloning.",
    model: "A template is a reusable copy of a VM (disks + configuration files) that cannot be started or modified until converted back to a VM; it speeds up creating new VMs. Cloning completely copies a source VM at a point in time, and the clone keeps the same settings including hostname and IP address as the source, so the clone and source cannot run at the same time (IP conflict).",
    keywords: ["template", "reusable copy", "cannot start/modify", "cloning", "same hostname/IP", "cannot run together"],
  },

  /* ===================== Lecture 8 ===================== */
  {
    id: "l8q1", lecture: "l8", type: "mcq", important: true,
    q: "What is the key difference between a container and a virtual machine?",
    options: [
      "A container includes its own OS but a VM does not",
      "A VM includes its own OS but a container does not (containers share the host OS)",
      "Containers are always slower to start than VMs",
      "VMs use OS-level virtualization while containers use hardware virtualization",
    ],
    answer: 1,
    explanation: "Each VM includes an OS; a container does not — it shares the host OS (OS-level virtualization).",
  },
  {
    id: "l8q2", lecture: "l8", type: "fill", important: true,
    q: "The four Vs of big data are Volume, Velocity, Variety, and ____.",
    answer: "Value", accept: ["value"],
    explanation: "Volume, Velocity, Variety, Value.",
  },
  {
    id: "l8q3", lecture: "l8", type: "mcq", important: true,
    q: "Which technology processes data right on or very near the devices attached to sensors?",
    options: ["Fog computing", "Edge computing", "Grid computing", "Serial computing"],
    answer: 1,
    explanation: "Edge computing happens right on the devices (or a nearby gateway); fog is further away.",
  },
  {
    id: "l8q4", lecture: "l8", type: "mcq", important: true,
    q: "Serverless computing in which the provider runs self-contained functions is known as:",
    options: ["BaaS", "IaaS", "FaaS", "PaaS"],
    answer: 2,
    explanation: "FaaS (Functions as a Service) runs self-contained functions; BaaS provides a managed backend.",
  },
  {
    id: "l8q5", lecture: "l8", type: "tf", important: true,
    q: "Big data could not work without cloud computing in its original conception.",
    answer: true,
    explanation: "Big data was originally an application of cloud computing and could not work without it.",
  },
  {
    id: "l8q6", lecture: "l8", type: "match", important: true,
    q: "Match each trend to its description.",
    pairs: [
      { left: "IoT", right: "Connecting everything over the Internet" },
      { left: "Docker", right: "Open-source application container engine" },
      { left: "Microservices", right: "Loosely-coupled, independently-deployed services" },
      { left: "Serverless", right: "Run apps without managing servers" },
    ],
    explanation: "Emerging technologies from Lecture 8.",
  },
  {
    id: "l8q7", lecture: "l8", type: "mcq",
    q: "Which is listed as a disadvantage of cloud computing?",
    options: ["Higher resource utilization", "Latency due to distant data centers", "Rapid elasticity", "On-demand self-service"],
    answer: 1,
    explanation: "Cloud disadvantages: latency, network congestion, and security.",
  },
  {
    id: "l8q8", lecture: "l8", type: "fill",
    q: "Microservices is a way to ____ an application, while serverless is a way to run an application.",
    answer: "design", accept: ["design"],
    explanation: "Microservices = design approach; serverless = run approach.",
  },
  {
    id: "l8q9", lecture: "l8", type: "short", important: true,
    q: "List the three main disadvantages of cloud computing and briefly explain one of them.",
    model: "The three disadvantages are latency, network congestion, and security. For example, latency occurs because data centers are often geographically far from the data entry point, so there is a delay in processing — a problem when data must be processed in real time. (Network congestion: outages/weak connectivity interrupt services due to high Internet dependency. Security: sensitive data is sent to a third-party provider and could be exposed.)",
    keywords: ["latency", "network congestion", "security", "Internet dependency"],
  },
];
