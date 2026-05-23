<template>
 <div class="backend-layout">
    <el-container class="main-container">
      <Sidebar />
      <el-container>
        <el-header>
          <Navbar />
        </el-header>
        <el-main class="main-container">
          <router-view class="main-container" />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import Sidebar from '@/components/Sidebar.vue'
import Navbar from '@/components/Navbar.vue'




</script>



<style lang="scss" scoped>
.backend-layout {
  height: 100vh;
  .el-header{
    height:  74px !important; 
  }
  .main-container {
    height: 100%;
    .main-container {
      padding: 20px;
      background-color: #fff;
      min-height: calc(100vh - 74px);
    }
  }
}


</style>