/* ============================================================
   Exams -> window.EXAMS
   { id, title, source:"real"|"mock", duration(min), marks, intro,
     questions:[ { id, type, marks, lecture, ...type fields } ] }
   NOTE: No past papers were provided for this folder, so these are
   MOCK exams written from the lecture content. Question types reuse
   mcq | tf | fill | short. If you later add a real past paper, set
   source:"real" and tag each question's `lecture` so the app folds
   them into per-lecture practice with a "Past exam" badge.
   IMPORTANT: marks must equal the sum of question marks.
   ============================================================ */
window.EXAMS = [
  /* ----------------- Mock Midterm (L1-L4) ----------------- */
  {
    id: "mock-mid",
    title: "Mock Midterm — Lectures 1-4",
    source: "mock",
    duration: 45,
    marks: 28,
    intro: "Covers cloud fundamentals, compute virtualization, and network basics part 1. Mix of objective and short-answer questions.",
    questions: [
      {
        id: "m1", type: "mcq", marks: 2, lecture: "l1",
        q: "Which of the following is NOT one of the five characteristics of cloud computing?",
        options: ["Rapid elasticity", "Resource pooling", "Manual provisioning by the provider", "Measured service"],
        answer: 2,
        explanation: "On-demand self-service means the consumer provisions resources without provider/human interaction.",
      },
      {
        id: "m2", type: "mcq", marks: 2, lecture: "l1",
        q: "Outsourcing servers, storage, and network components as a fully managed service is which model?",
        options: ["SaaS", "PaaS", "IaaS", "FaaS"],
        answer: 2,
        explanation: "IaaS delivers infrastructure (compute/storage/network) as a service.",
      },
      {
        id: "m3", type: "tf", marks: 2, lecture: "l1",
        q: "A hybrid cloud may comprise two or more different types of clouds (e.g. public and private).",
        answer: true,
        explanation: "Hybrid cloud combines two or more cloud types.",
      },
      {
        id: "m4", type: "fill", marks: 2, lecture: "l2",
        q: "The virtualization software layer between the host and guest OS is the ____.",
        answer: "hypervisor", accept: ["vmm", "virtual machine monitor"],
        explanation: "Also called the VMM.",
      },
      {
        id: "m5", type: "mcq", marks: 2, lecture: "l2",
        q: "Which is a Type 1 (bare-metal) hypervisor?",
        options: ["VMware Workstation", "Virtual PC", "VMware ESX Server", "Notepad"],
        answer: 2,
        explanation: "ESX Server is bare-metal; Workstation/Virtual PC are hosted (Type 2).",
      },
      {
        id: "m6", type: "tf", marks: 2, lecture: "l2",
        q: "Paravirtualization requires modifying the guest OS so it uses hypercalls.",
        answer: true,
        explanation: "Paravirtualization modifies the guest OS; full virtualization does not.",
      },
      {
        id: "m7", type: "mcq", marks: 2, lecture: "l3",
        q: "In KVM, which component emulates I/O devices?",
        options: ["The KVM kernel module", "QEMU", "Dom0", "The BIOS"],
        answer: 1,
        explanation: "QEMU emulates I/O devices; the KVM module handles CPU/memory.",
      },
      {
        id: "m8", type: "mcq", marks: 2, lecture: "l3",
        q: "Which Xen domain is privileged and manages all other domains?",
        options: ["DomU", "Dom0", "DomZ", "HVM"],
        answer: 1,
        explanation: "Dom0 is the privileged control domain.",
      },
      {
        id: "m9", type: "fill", marks: 2, lecture: "l4",
        q: "Traffic that passes through a router in a virtualized environment is called ____ traffic.",
        answer: "north-south", accept: ["north south", "northsouth"],
        explanation: "North-south passes through a router; east-west does not.",
      },
      {
        id: "m10", type: "mcq", marks: 2, lecture: "l4",
        q: "A VLAN tag is how many bytes (802.1Q)?",
        options: ["1 byte", "2 bytes", "4 bytes", "8 bytes"],
        answer: 2,
        explanation: "The 802.1Q VLAN tag is 4 bytes.",
      },
      {
        id: "m11", type: "short", marks: 4, lecture: "l1",
        q: "Define cloud computing (you may paraphrase the NIST definition) and name its three service models.",
        model: "Cloud computing is a model for enabling on-demand network access to a shared pool of configurable computing resources (networks, servers, storage, applications, services) that can be rapidly provisioned and released with minimal management effort or provider interaction. The three service models are IaaS (Infrastructure as a Service), PaaS (Platform as a Service), and SaaS (Software as a Service).",
        keywords: ["on-demand", "shared pool", "configurable resources", "IaaS", "PaaS", "SaaS"],
      },
      {
        id: "m12", type: "short", marks: 4, lecture: "l2",
        q: "Name the four characteristics of virtualization and briefly describe two of them.",
        model: "The four characteristics are partitioning, isolation, encapsulation, and hardware independence. Partitioning: the VMM allocates server resources to multiple VMs, each running an independent OS. Isolation: VMs are logically isolated so a crash or infection in one does not affect others. Encapsulation: a VM is stored as hardware-independent files. Hardware independence: an encapsulated VM can be migrated to any host running the same VMM regardless of hardware.",
        keywords: ["partitioning", "isolation", "encapsulation", "hardware independence"],
      },
    ],
  },

  /* ----------------- Mock Final (all lectures) ----------------- */
  {
    id: "mock-final",
    title: "Mock Final — All Lectures (1-8)",
    source: "mock",
    duration: 90,
    marks: 44,
    intro: "Comprehensive mock covering all eight lectures: fundamentals, compute/network/storage virtualization, virtualization features, and cloud trends.",
    questions: [
      {
        id: "f1", type: "mcq", marks: 2, lecture: "l1",
        q: "\"Metering is not billing, although billing is based on metering\" relates to which characteristic?",
        options: ["Rapid elasticity", "Measured service", "Resource pooling", "Broad network access"],
        answer: 1,
        explanation: "Measured service meters usage; billing derives from metering.",
      },
      {
        id: "f2", type: "mcq", marks: 2, lecture: "l2",
        q: "Ring 0 in CPU protection rings is characterized by:",
        options: ["Least privilege", "Direct hardware access (highest privilege)", "Only used by user applications", "No access to memory"],
        answer: 1,
        explanation: "Ring 0 has direct hardware access; Ring 3 is least privileged.",
      },
      {
        id: "f3", type: "tf", marks: 2, lecture: "l2",
        q: "In memory virtualization, the hypervisor maps physical memory (PA) to machine memory (MA).",
        answer: true,
        explanation: "VM OS maps VA→PA; hypervisor maps PA→MA.",
      },
      {
        id: "f4", type: "mcq", marks: 2, lecture: "l3",
        q: "Which I/O virtualization method requires special hardware and limits each device to one VM?",
        options: ["Emulation", "Paravirtualization", "IO-through (passthrough)", "Binary translation"],
        answer: 2,
        explanation: "IO-through gives best performance but couples device to one VM and needs special hardware.",
      },
      {
        id: "f5", type: "fill", marks: 2, lecture: "l3",
        q: "KVM is implemented as a Linux ____ module.",
        answer: "kernel", accept: ["kernel module"],
        explanation: "KVM is a Linux kernel module.",
      },
      {
        id: "f6", type: "mcq", marks: 2, lecture: "l4",
        q: "Which link carries untagged frames and connects a host to a switch?",
        options: ["Trunk link", "Access link", "Uplink", "Backbone link"],
        answer: 1,
        explanation: "Access links carry untagged frames to hosts; trunk links carry tagged frames.",
      },
      {
        id: "f7", type: "tf", marks: 2, lecture: "l4",
        q: "Broadcast packets can be propagated across different VLANs.",
        answer: false,
        explanation: "Broadcasts stay within a VLAN; they do not cross VLANs.",
      },
      {
        id: "f8", type: "mcq", marks: 2, lecture: "l5",
        q: "A Layer-3 switch differs from a Layer-2 switch because it:",
        options: ["Only forwards by MAC address", "Has built-in IP routing", "Works only at the physical layer", "Cannot connect VLANs"],
        answer: 1,
        explanation: "An L3 switch combines switching with IP routing.",
      },
      {
        id: "f9", type: "mcq", marks: 2, lecture: "l5",
        q: "Which VM networking mode conceals the VM's IP address by translating it to the host network IP?",
        options: ["Bridged", "NAT", "Trunk", "DVS"],
        answer: 1,
        explanation: "NAT translates/conceals the VM's source IP.",
      },
      {
        id: "f10", type: "mcq", marks: 2, lecture: "l6",
        q: "Which RAID level provides striping with NO redundancy?",
        options: ["RAID 0", "RAID 1", "RAID 5", "RAID 6"],
        answer: 0,
        explanation: "RAID 0 is striping with no redundancy.",
      },
      {
        id: "f11", type: "fill", marks: 2, lecture: "l6",
        q: "A block storage unit mapped to a host for read/write is called a ____.",
        answer: "LUN", accept: ["logical unit number", "logical unit"],
        explanation: "LUN = Logical Unit Number.",
      },
      {
        id: "f12", type: "tf", marks: 2, lecture: "l6",
        q: "Distributed storage uses replication rather than RAID because drives are spread across servers.",
        answer: true,
        explanation: "RAID can't be used across distributed servers; replication keeps copies on different servers.",
      },
      {
        id: "f13", type: "mcq", marks: 2, lecture: "l7",
        q: "Which feature automatically migrates VMs off a failed host to keep services running?",
        options: ["Load balancing", "High Availability (HA)", "Hot-add", "Snapshot"],
        answer: 1,
        explanation: "HA migrates VMs from a faulty node.",
      },
      {
        id: "f14", type: "mcq", marks: 2, lecture: "l7",
        q: "Reclaiming unused memory from one VM to allocate to others (apps unaware) is:",
        options: ["Memory sharing", "Memory ballooning", "Memory swapping", "Hot-add"],
        answer: 1,
        explanation: "Memory ballooning reclaims unused memory for other VMs.",
      },
      {
        id: "f15", type: "mcq", marks: 2, lecture: "l8",
        q: "The key difference between a container and a VM is that:",
        options: [
          "A container includes a full OS; a VM does not",
          "A VM includes a full OS; a container shares the host OS",
          "Containers are heavier than VMs",
          "VMs use OS-level virtualization",
        ],
        answer: 1,
        explanation: "A VM includes its own OS; a container shares the host OS.",
      },
      {
        id: "f16", type: "fill", marks: 2, lecture: "l8",
        q: "Serverless that runs self-contained functions is abbreviated ____.",
        answer: "FaaS", accept: ["functions as a service", "function as a service"],
        explanation: "FaaS = Functions as a Service.",
      },
      {
        id: "f17", type: "short", marks: 6, lecture: "l3",
        q: "Compare KVM and Xen, addressing (a) where each runs, (b) the virtualization technique each uses, and (c) the role of Dom0 in Xen.",
        model: "(a) KVM is a module inside the Linux kernel and runs as a Linux process; Xen runs directly on the hardware as a bare-metal (Type 1) hypervisor with VMs running on top of it. (b) KVM uses full virtualization (virtualizing CPU and memory, with QEMU emulating I/O); Xen uses paravirtualization, which requires modifying the guest OS. (c) In Xen, Dom0 is the privileged control domain that starts first, has direct hardware access and device drivers, and manages all other (unprivileged DomU) domains, forwarding their hardware access via frontend/backend drivers.",
        keywords: ["kernel module", "process", "bare-metal", "full virtualization", "paravirtualization", "Dom0", "DomU", "frontend/backend"],
      },
      {
        id: "f18", type: "short", marks: 6, lecture: "l8",
        q: "Define IoT and big data, give the four Vs of big data, and explain the relationship between IoT, big data, and cloud computing.",
        model: "IoT (Internet of Things) is the concept of connecting everything over the Internet (people-people, people-things, things-things), extending the Internet into physical objects using technologies like RFID and sensors. Big data refers to data sets too large or complex for traditional software, generated largely by IoT. Its four Vs are Volume, Velocity, Variety, and Value. Relationship: IoT is a major source of big data; cloud computing provides the rapid elasticity and computing power needed to store and mine that data — big data was originally an application of cloud computing and could not work without it. The three technologies reinforce each other.",
        keywords: ["IoT", "big data", "Volume", "Velocity", "Variety", "Value", "rapid elasticity", "source of big data"],
      },
    ],
  },
];
