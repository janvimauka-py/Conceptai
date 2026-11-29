export interface CSModule {
  id: string;
  category: 'fundamentals' | 'c_programming' | 'cpp_programming' | 'dsa' | 'advanced_cs';
  title: string;
  icon: string;
  summary: string;
  keyConcepts: string[];
  codeSnippet?: {
    language: string;
    code: string;
    explanation: string;
  };
  complexity?: {
    time: string;
    space: string;
  };
  practicalUse: string;
}

export const CS_CATALOG: CSModule[] = [
  // 1. Fundamentals - Binary & Logic Gates
  {
    id: 'cs_binary_logic',
    category: 'fundamentals',
    title: 'Binary Representation & Boolean Logic Gates',
    icon: 'Binary',
    summary: 'The mathematical bedrock of all modern digital computation. Transistors act as electronic switches executing Boolean algebra operations: AND, OR, NOT, XOR, and universal NAND/NOR gates.',
    keyConcepts: [
      'Base-2 Binary Number System (Bits and Bytes: 1 Byte = 8 Bits)',
      'Two’s Complement Signed Integer Representation',
      'Fundamental Logic Gates: AND (A·B), OR (A+B), NOT (Ā), XOR (A⊕B)',
      'De Morgan’s Laws: (A·B)̄ = Ā + B̄ and (A+B)̄ = Ā · B̄',
      'Universal Gates: NAND and NOR can synthesize any Boolean function',
    ],
    codeSnippet: {
      language: 'c',
      code: `// Bitwise manipulation in C
#include <stdio.h>

int main() {
    unsigned char a = 0b00001100; // 12
    unsigned char b = 0b00001010; // 10
    
    printf("Bitwise AND (a & b): %d\\n", a & b); // 0b00001000 = 8
    printf("Bitwise OR  (a | b): %d\\n", a | b); // 0b00001110 = 14
    printf("Bitwise XOR (a ^ b): %d\\n", a ^ b); // 0b00000110 = 6
    printf("Bit Shift   (a << 1): %d\\n", a << 1); // 24 (multiply by 2)
    return 0;
}`,
      explanation: 'Bitwise operators execute in a single CPU clock cycle, enabling ultra-fast bitmask flags and low-level hardware control.',
    },
    practicalUse: 'Microcontroller register control, network subnet masking (IPv4/IPv6), cryptographic hashes, and graphics pixel blending.',
  },

  // 2. Fundamentals - CPU Architecture & Memory Hierarchy
  {
    id: 'cs_cpu_memory',
    category: 'fundamentals',
    title: 'CPU Architecture & The Memory Hierarchy',
    icon: 'Cpu',
    summary: 'How modern Von Neumann and Harvard processors fetch, decode, and execute instructions. Balances the trade-off between blazing-fast microscopic cache memory and high-capacity system storage.',
    keyConcepts: [
      'Von Neumann Architecture: CPU (ALU, Registers, Control Unit) + Memory Bus',
      'Instruction Cycle: Fetch -> Decode -> Execute -> Writeback',
      'Memory Latency Hierarchy: CPU Registers (0.5 ns) -> L1 Cache (1 ns) -> L2 Cache (4 ns) -> L3 Cache (15 ns) -> DDR RAM (60 ns) -> NVMe SSD (20,000 ns)',
      'Cache Coherence & Spatial/Temporal Locality (Cache Lines)',
      'Instruction Pipelining, Branch Prediction & Speculative Execution',
    ],
    practicalUse: 'Writing cache-friendly software algorithms (row-major vs column-major array traversal), preventing CPU cache misses in high-frequency trading.',
  },

  // 3. Fundamentals - Operating Systems & Concurrency
  {
    id: 'cs_os_concurrency',
    category: 'fundamentals',
    title: 'Operating Systems: Processes, Threads & Deadlock',
    icon: 'Terminal',
    summary: 'The system software managing physical hardware resources. Manages process isolation via virtual memory, preemptive multitasking scheduling, and synchronization across concurrent threads.',
    keyConcepts: [
      'Processes (Independent virtual address space) vs Threads (Shared heap memory)',
      'Virtual Memory & Paging: Translation Lookaside Buffer (TLB) and Page Faults',
      'Race Conditions & Synchronization Primitives: Mutexes, Spinlocks, Semaphores',
      'Coffman Conditions for Deadlock: Mutual exclusion, Hold and wait, No preemption, Circular wait',
      'Context Switching overhead and CPU scheduling algorithms (Round Robin, CFS)',
    ],
    codeSnippet: {
      language: 'c',
      code: `// POSIX Thread Synchronization with Mutex in C
#include <stdio.h>
#include <pthread.h>

long counter = 0;
pthread_mutex_t lock;

void* increment(void* arg) {
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&lock);
        counter++; // Critical Section
        pthread_mutex_unlock(&lock);
    }
    return NULL;
}

int main() {
    pthread_t t1, t2;
    pthread_mutex_init(&lock, NULL);
    pthread_create(&t1, NULL, increment, NULL);
    pthread_create(&t2, NULL, increment, NULL);
    pthread_join(t1, NULL);
    pthread_join(t2, NULL);
    printf("Final Atomic Counter: %ld\\n", counter); // 200000
    pthread_mutex_destroy(&lock);
    return 0;
}`,
      explanation: 'Mutex locks serialize access to shared memory, preventing race conditions from corrupting the final counter.',
    },
    practicalUse: 'High-throughput web servers (Nginx, Node.js worker pools), database connection engines, and real-time operating systems (RTOS).',
  },

  // 4. C Programming - Pointers & Memory Management
  {
    id: 'c_pointers_memory',
    category: 'c_programming',
    title: 'C Pointers, Memory Addresses & Dynamic Allocation',
    icon: 'Hash',
    summary: 'Pointers are the superpower of C, holding the raw 64-bit hexadecimal memory addresses of variables. They enable direct hardware interaction, zero-copy performance, and dynamic heap allocation.',
    keyConcepts: [
      'Address-of operator (&) and Dereference operator (*)',
      'Pointer Arithmetic: ptr + 1 advances by sizeof(type) bytes',
      'Dynamic Memory Allocation: malloc(), calloc(), realloc(), free()',
      'Memory Leaks, Dangling Pointers, and Buffer Overflows',
      'Stack Memory (Fast, automatic scope allocation) vs Heap Memory (Manual, persistent)',
    ],
    codeSnippet: {
      language: 'c',
      code: `// Dynamic Heap Allocation & Pointer Navigation in C
#include <stdio.h>
#include <stdlib.h>

int main() {
    int n = 5;
    // Allocate contiguous array of 5 integers on Heap
    int *arr = (int*)malloc(n * sizeof(int));
    if (arr == NULL) {
        perror("Heap allocation failed");
        return 1;
    }
    
    // Pointer arithmetic assignment
    for (int i = 0; i < n; i++) {
        *(arr + i) = (i + 1) * 10;
    }
    
    // Print contents using array notation
    for (int i = 0; i < n; i++) {
        printf("arr[%d] = %d (address: %p)\\n", i, arr[i], (void*)&arr[i]);
    }
    
    // Free heap memory to prevent memory leaks!
    free(arr);
    arr = NULL; // Prevent dangling pointer
    return 0;
}`,
      explanation: 'malloc() reserves raw heap bytes. Freeing the pointer releases memory back to the OS.',
    },
    practicalUse: 'Linux kernel development, embedded microcontroller firmware, audio codec engines, and high-performance game engines.',
  },

  // 5. C Programming - Structs & Custom Types
  {
    id: 'c_structs_memory_layout',
    category: 'c_programming',
    title: 'C Structures, Typedef & Memory Alignment',
    icon: 'Layers',
    summary: 'Structures allow grouping heterogeneous data types into a unified custom record. Understanding byte padding and memory alignment is critical for systems programming.',
    keyConcepts: [
      'Struct definition and member access via dot (.) and arrow (->) operators',
      'typedef for clean type aliasing',
      'Structure Padding and Byte Alignment: CPU architectures fetch words on 4 or 8-byte boundaries',
      'Unions (sharing the same memory location across different types)',
      'Function Pointers for callback dispatch',
    ],
    codeSnippet: {
      language: 'c',
      code: `// C Struct with Memory Alignment and Pointer Arrow Access
#include <stdio.h>

typedef struct {
    int id;          // 4 bytes
    char code;       // 1 byte (+ 3 bytes padding)
    double telemetry; // 8 bytes
} SensorData;

void printSensor(const SensorData *s) {
    printf("Sensor ID: %d | Code: %c | Telemetry: %.2f\\n",
           s->id, s->code, s->telemetry);
}

int main() {
    SensorData s1 = { .id = 101, .code = 'T', .telemetry = 98.6 };
    printSensor(&s1);
    printf("Sizeof SensorData: %zu bytes (padded)\\n", sizeof(SensorData)); // 16 bytes
    return 0;
}`,
      explanation: 'Passing structs by const pointer avoids expensive copying of large data structures across function calls.',
    },
    practicalUse: 'Network packet headers (TCP/IP header unpacking), operating system file system inode descriptors, and hardware sensor telemetry.',
  },

  // 6. C++ Programming - Object-Oriented Programming (OOP)
  {
    id: 'cpp_oop_principles',
    category: 'cpp_programming',
    title: 'C++ OOP: Classes, Encapsulation, Inheritance & Polymorphism',
    icon: 'Box',
    summary: 'C++ enhances C with Object-Oriented Programming: Encapsulation bundles data and methods; Inheritance creates code hierarchies; Polymorphism enables dynamic runtime method dispatch via virtual tables.',
    keyConcepts: [
      'Encapsulation: private, protected, and public access specifiers',
      'Constructors, Destructors, and the Rule of Five (Copy/Move semantics)',
      'Inheritance and Base/Derived class relationships',
      'Virtual functions and runtime polymorphism via vtable (virtual method table)',
      'Pure virtual functions and Abstract Base Classes (interfaces)',
    ],
    codeSnippet: {
      language: 'cpp',
      code: `// C++ Runtime Polymorphism with Virtual Destructor
#include <iostream>
#include <memory>
#include <vector>

class Shape {
public:
    virtual ~Shape() = default; // Essential virtual destructor
    virtual double area() const = 0; // Pure virtual method
};

class Circle : public Shape {
    double radius;
public:
    Circle(double r) : radius(r) {}
    double area() const override { return 3.14159 * radius * radius; }
};

int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Circle>(5.0));
    for (const auto& s : shapes) {
        std::cout << "Shape area: " << s->area() << std::endl;
    }
    return 0;
}`,
      explanation: 'Virtual functions dynamically resolve calls at runtime based on the actual derived object instance.',
    },
    practicalUse: 'GUI window frameworks (Qt), game engine entity component systems (Unreal Engine), and financial trading simulator models.',
  },

  // 7. C++ Programming - Standard Template Library (STL)
  {
    id: 'cpp_stl_templates',
    category: 'cpp_programming',
    title: 'C++ STL: Containers, Iterators, Algorithms & Smart Pointers',
    icon: 'Package',
    summary: 'The powerhouse of modern C++. STL delivers battle-tested, high-performance data structures: dynamic arrays (std::vector), hash tables (std::unordered_map), balanced trees (std::set), and modern memory-safe smart pointers.',
    keyConcepts: [
      'Sequential Containers: std::vector, std::deque, std::list',
      'Associative Containers: std::map (Red-Black Tree, O(log N)), std::unordered_map (Hash Table, O(1))',
      'Smart Pointers (RAII): std::unique_ptr (exclusive ownership) and std::shared_ptr (reference counting)',
      'Iterators and <algorithm> functions: std::sort, std::find, std::transform',
      'Lambda functions and auto type deduction (C++11/14/17/20)',
    ],
    codeSnippet: {
      language: 'cpp',
      code: `// Modern C++ STL Containers & Lambda Algorithms
#include <iostream>
#include <vector>
#include <algorithm>
#include <unordered_map>

int main() {
    std::vector<int> numbers = {5, 2, 9, 1, 7, 3};
    
    // Sort ascending using lambda
    std::sort(numbers.begin(), numbers.end());
    
    // Hash map frequency counting
    std::unordered_map<std::string, int> wordCount;
    wordCount["physics"] = 42;
    wordCount["quantum"] = 100;
    
    for (int n : numbers) std::cout << n << " ";
    std::cout << "\\nQuantum frequency: " << wordCount["quantum"] << std::endl;
    return 0;
}`,
      explanation: 'STL algorithms operate on iterator ranges with optimized compile-time template inlining.',
    },
    practicalUse: 'High-frequency algorithmic trading engines, competitive programming, game physics engines, and large-scale backend infrastructure.',
  },

  // 8. DSA - Sorting & Searching Algorithms
  {
    id: 'dsa_sorting_searching',
    category: 'dsa',
    title: 'Data Structures & Algorithms: Sorting & Searching',
    icon: 'ArrowUpDown',
    summary: 'Fundamental algorithms that order and query collections. Highlights the difference between quadratic O(N²) sorts (Bubble, Insertion) and divide-and-conquer O(N log N) algorithms (MergeSort, QuickSort).',
    keyConcepts: [
      'Bubble Sort / Insertion Sort / Selection Sort: O(N²) comparisons, good for small/nearly sorted data',
      'QuickSort: Divide-and-conquer with pivot partitioning; O(N log N) average, O(N²) worst-case',
      'MergeSort: Guaranteed O(N log N) stable sort, requires O(N) auxiliary space',
      'Binary Search: O(log N) search on pre-sorted arrays by halving search space',
      'Space-Time Trade-offs and In-Place Sorting',
    ],
    complexity: {
      time: 'QuickSort Avg: O(N log N) | Binary Search: O(log N)',
      space: 'QuickSort: O(log N) recursive stack | MergeSort: O(N)',
    },
    practicalUse: 'Database index lookups (B-Trees), search engine ranking passes, and operating system file sorting.',
  },

  // 9. DSA - Linear & Hierarchical Structures
  {
    id: 'dsa_structures',
    category: 'dsa',
    title: 'Data Structures: Linked Lists, Stacks, Queues, Trees & Graphs',
    icon: 'Network',
    summary: 'The building blocks of structured computer memory. From LIFO stacks and FIFO queues to binary search trees and general graph representations for modeling networks.',
    keyConcepts: [
      'Linked Lists: Dynamic node chains with O(1) insertions given pointer, O(N) access',
      'Stack (LIFO: Push, Pop) and Queue (FIFO: Enqueue, Dequeue)',
      'Binary Search Tree (BST): Left child < Root < Right child; balanced trees guarantee O(log N)',
      'Heaps & Priority Queues: Complete binary trees maintaining max/min invariant for O(1) top access',
      'Graphs: Adjacency List vs Adjacency Matrix representations; Traversal via BFS and DFS',
    ],
    complexity: {
      time: 'BST Search/Insert: O(log N) balanced | Heap Insert: O(log N)',
      space: 'O(V + E) for Adjacency List graph representation',
    },
    practicalUse: 'Compiler call stack execution, undo/redo buffers, Dijkstra GPS navigation routing, and social network connection graphs.',
  },

  // 10. Advanced CS - Distributed Systems & Networking
  {
    id: 'cs_distributed_networking',
    category: 'advanced_cs',
    title: 'Distributed Systems, Networking & Cloud Architecture',
    icon: 'Globe',
    summary: 'How hundreds of independent servers coordinate reliably over unpredictable networks. Covers the OSI model, TCP vs UDP, CAP theorem, consensus protocols, and microservices.',
    keyConcepts: [
      'OSI 7-Layer Model & TCP/IP 4-Layer Architecture (Transport, IP, Data Link, Physical)',
      'TCP (Reliable, ordered, 3-way handshake) vs UDP (Low-latency connectionless datagrams)',
      'HTTP/1.1 vs HTTP/2 (Multiplexing) vs HTTP/3 (QUIC over UDP)',
      'CAP Theorem: Consistency, Availability, Partition Tolerance (pick at most two)',
      'Consensus Algorithms (Raft, Paxos) and Eventual Consistency in Distributed Databases',
    ],
    practicalUse: 'Cloud architectures (AWS, Google Cloud), content delivery networks (Cloudflare), and global financial transaction ledgers.',
  },
];
